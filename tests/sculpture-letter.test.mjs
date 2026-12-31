import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";
import { ModuleKind, ScriptTarget, transpileModule } from "typescript";

const configSource = readFileSync(new URL("../src/config.ts", import.meta.url), "utf8");
const { outputText } = transpileModule(configSource, {
	compilerOptions: { module: ModuleKind.CommonJS, target: ScriptTarget.ES2022 },
});
const moduleContext = { exports: {} };
runInNewContext(outputText, moduleContext);
const {
	resolveSculptureLetter,
	resolveBrandLogo,
	resolveOgImage,
	resolveGlyphBounds,
	shouldReplaceInitialWithLogo,
} = moduleContext.exports;

test("resolveSculptureLetter extracts the first English letter or falls back to A", () => {
	assert.equal(resolveSculptureLetter("Atlas", "auto"), "A");
	assert.equal(resolveSculptureLetter("Caldera", "auto"), "C");
	assert.equal(resolveSculptureLetter("caldera", "auto"), "C");
	assert.equal(resolveSculptureLetter("404-notes", "auto"), "N");
	assert.equal(resolveSculptureLetter("火山笔记", "auto"), "A");
	assert.equal(resolveSculptureLetter("火山笔记", "Q"), "Q");
	assert.equal(resolveSculptureLetter("Atlas", "G"), "G");
});

test("resolveBrandLogo, resolveOgImage and resolveGlyphBounds treat A-Z uniformly", () => {
	for (const letter of "ABCDEFGHIJKLMNOPQRSTUVWXYZ") {
		const expected = `/basalt/${letter.toLowerCase()}.webp`;
		assert.equal(resolveBrandLogo(letter), expected);
		assert.equal(resolveOgImage(letter), expected);
		assert.equal(resolveGlyphBounds(letter).length, 4);
	}
});

test("shouldReplaceInitialWithLogo only replaces matching English initial characters", () => {
	assert.equal(shouldReplaceInitialWithLogo("Atlas", "A"), true);
	assert.equal(shouldReplaceInitialWithLogo("Caldera", "C"), true);
	assert.equal(shouldReplaceInitialWithLogo("caldera", "C"), true);
	assert.equal(shouldReplaceInitialWithLogo("火山笔记", "A"), false);
	assert.equal(shouldReplaceInitialWithLogo("404-notes", "N"), false);
});

test("all A-Z basalt modules, WebP assets and Inter OFL license exist as peers", () => {
	assert.equal(existsSync(new URL("../public/basalt.webp", import.meta.url)), false);
	assert.ok(existsSync(new URL("../src/scripts/basalt/scene.ts", import.meta.url)));
	assert.ok(existsSync(new URL("../src/scripts/basalt/engine.ts", import.meta.url)));
	assert.ok(existsSync(new URL("../src/scripts/basalt/INTER-OFL.txt", import.meta.url)));
	for (const letter of "abcdefghijklmnopqrstuvwxyz") {
		assert.ok(
			existsSync(new URL(`../src/scripts/basalt/letters/${letter}.ts`, import.meta.url)),
			`Missing letter module ${letter}.ts`,
		);
		assert.ok(
			existsSync(new URL(`../public/basalt/${letter}.webp`, import.meta.url)),
			`Missing volcanic WebP asset ${letter}.webp`,
		);
	}
});
