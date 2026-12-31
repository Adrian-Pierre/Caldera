import { existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { imageMetadata } from "astro/assets/utils";
import { visit } from "unist-util-visit";

const pending = new Map();

function readCache(cachePath) {
	if (!cachePath || !existsSync(cachePath)) return {};
	return JSON.parse(readFileSync(cachePath, "utf8"));
}

// Merge new entries only. Keep original dimensions even for resized WebP copies.
function saveSizes(cachePath, additions) {
	if (!cachePath) return;
	const cache = readCache(cachePath);
	let changed = false;
	for (const [key, size] of additions) {
		if (Object.hasOwn(cache, key)) continue;
		cache[key] = size;
		changed = true;
	}
	if (!changed) return;
	const lines = Object.entries(cache).map(
		([key, size]) => `\t${JSON.stringify(key)}: [${size.join(", ")}]`,
	);
	const temp = `${cachePath}.${process.pid}.tmp`;
	writeFileSync(temp, `{\n${lines.join(",\n")}\n}\n`);
	renameSync(temp, cachePath);
}

async function measure(src, local) {
	if (local) return imageMetadata(await readFile(`public${local}`), local);

	const response = await fetch(src, {
		headers: { Range: "bytes=0-262143" },
		signal: AbortSignal.timeout(5000),
		redirect: "error",
	});
	if (!response.ok || !response.body) throw new Error(`HTTP ${response.status}`);
	// Some hosts ignore Range. Stop reading once we have the header.
	const chunks = [];
	let length = 0;
	for await (const chunk of response.body) {
		chunks.push(chunk);
		length += chunk.length;
		if (length >= 262144) break;
	}
	return imageMetadata(Buffer.concat(chunks), src);
}

async function fillSize(props, cache, additions, options) {
	const { remoteBase, localBase } = options;
	const src = props.src;
	if (!remoteBase || typeof src !== "string" || !src.startsWith(remoteBase)) return;
	const key = src.slice(remoteBase.length);
	if (!/^[\w.-]+$/.test(key)) return;
	const local = `${localBase}${key}.webp`;
	const hasLocal = existsSync(`public${local}`);
	if (hasLocal) props.src = local;
	if (props.width != null || props.height != null) return;

	let size = cache[key];
	if (!Array.isArray(size)) {
		if (!pending.has(key)) {
			pending.set(
				key,
				measure(src, hasLocal ? local : null).finally(() => pending.delete(key)),
			);
		}
		try {
			const { width, height } = await pending.get(key);
			size = [width, height];
			additions.set(key, size);
		} catch (error) {
			console.warn(`图片尺寸获取失败，保留原图：${src} (${error.message})`);
			return;
		}
	}
	[props.width, props.height] = size;
}

export function rehypeImages(options = {}) {
	const remoteBase = options.remoteBaseUrl ? options.remoteBaseUrl.replace(/\/?$/, "/") : "";
	const localBase = (options.localDir || "/figures/").replace(/\/?$/, "/");
	const cachePath = options.dimensionsCachePath || "src/plugins/image-dimensions.json";
	const normalized = { remoteBase, localBase };

	return async (tree) => {
		const cache = readCache(cachePath);
		const additions = new Map();
		const tasks = [];
		visit(tree, "element", (node) => {
			if (node.tagName !== "img") return;
			node.properties ??= {};
			const props = node.properties;
			props.loading ??= "lazy";
			props.decoding ??= "async";
			tasks.push(fillSize(props, cache, additions, normalized));
		});
		await Promise.all(tasks);
		if (additions.size) saveSizes(cachePath, additions);
	};
}
