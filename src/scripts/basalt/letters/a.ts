import {
	type BasaltSceneData,
	type CachedChip,
	type CachedStratum,
	createBasaltScene,
	createSeededRandom,
	DEPTH,
	noise,
	ORIGIN_Y,
} from "../scene";
import type { BasaltModel } from "../types";

type Point = [number, number, number];
const outer = (y: number) => 1.48 - y * 0.452;
const inner = (y: number) => 0.81 - y * 0.423;
const seams = [0, 0.52, 0.99, 1.915, 2.56];
const rimRatio = 0.68;

// Each band is closed, including the inside of the counter and the caldera.
function stratumData(level: number): CachedStratum {
	const coords: number[] = [];
	const attributes: number[] = [];
	const indices: number[] = [];
	const low = seams[level];
	const high = seams[level + 1];

	function surface(
		w: number,
		h: number,
		point: (u: number, v: number) => Point,
		heat = 0,
		nightRim = 1,
	) {
		const base = coords.length / 3;
		for (let j = 0; j <= h; j++)
			for (let i = 0; i <= w; i++) {
				const [x, y, z] = point(i / w, j / h);
				const f = (s: number, offset: number) => noise.noise(x * s + 17, y * s + offset, z * s + 5);
				const warp = (offset: number) =>
					f(4, offset) * 0.051 +
					f(11, offset) * 0.028 +
					f(25, offset) * 0.017 +
					f(68, offset) * 0.009;
				const rim = Math.max(0, (y - 2.38) / 0.18);
				const t = y - low;
				const b = high - y;
				// Use world coordinates for matching fault edges on adjacent pieces.
				const fault = (a: number) =>
					0.072 * noise.noise(x * 1.94, a * 4.1, z * 2.6) +
					0.022 * noise.noise(x * 9, a * 8, z * 7) +
					x * 0.091 * Math.cos(a * 3.3);
				const yy =
					y +
					(fault(low) * b) / (high - low) +
					(fault(high) * t) / (high - low) +
					warp(2) * (0.72 + rim * 1.9);
				coords.push(x + warp(7), yy - ORIGIN_Y, z + warp(11));
				attributes.push(level > 0 ? t : 2, level < 3 ? b : 2, heat, nightRim);
				if (i < w && j < h) {
					const k = base + j * (w + 1) + i;
					indices.push(k, k + 1, k + w + 1, k + 1, k + w + 1, k + w + 2);
				}
			}
	}

	for (const sign of [-1, 1]) {
		const half = (y: number) => (level === 0 || level === 2 ? Math.max(0, inner(y)) : 0);
		for (const side of [-1, 1]) {
			surface(64, 48, (u, v) => {
				const y = low + v * (high - low);
				return [sign * (half(y) * (1 - u) + outer(y) * u), y, side * DEPTH];
			});
		}
		surface(48, 48, (u, v) => {
			const y = low + v * (high - low);
			return [sign * outer(y), y, (u * 2 - 1) * DEPTH];
		});
		if (level === 0 || level === 2) {
			// Keep the recessed walls of the triangular opening in shade.
			const nightRim = level === 2 ? 0 : 1;
			surface(
				48,
				48,
				(u, v) => {
					const y = low + v * (high - low);
					return [sign * half(y), y, (u * 2 - 1) * DEPTH];
				},
				0,
				nightRim,
			);
		}
		for (const y of [low, high]) {
			if (y === seams[4]) continue;
			surface(
				64,
				48,
				(u, v) => [sign * (half(y) * (1 - u) + outer(y) * u), y, (v * 2 - 1) * DEPTH],
				0.12,
			);
		}
	}
	if (level === 3) {
		for (const sign of [-1, 1])
			for (const flip of [true, false]) {
				const ring = (u: number, v: number, y: number): Point => {
					const a = sign;
					const b = 2 * u - 1;
					const scale = 1 - v + (v * rimRatio) / Math.hypot(a, b);
					return [(flip ? a : b) * outer(high) * scale, y, (flip ? b : a) * DEPTH * scale];
				};
				surface(48, 14, (u, v) => ring(u, v, high));
				surface(48, 18, (u, v) => ring(u, 1, high - v * 0.205), 0.65);
			}
		surface(36, 36, (u, v) => [(u - 0.5) * 0.57, high - 0.14, (v - 0.5) * 0.58], 1);
	}
	return {
		positions: new Float32Array(coords),
		faults: new Float32Array(attributes),
		indices: new Uint32Array(indices),
	};
}

function buildChips(): CachedChip[] {
	const random = createSeededRandom();
	const chips: CachedChip[] = [];
	for (let i = 0; i < 142; i++) {
		const y = random() * 2.82;
		const x = (outer(y) + 0.04 + 0.48 * random() ** 1.65) * (i % 2 ? 1 : -1);
		const z = (random() - 0.5) * 0.88;
		const radius = 0.004 + random() ** 5 * 0.036;
		const rx = random() * 4;
		const ry = random() * 4;
		const rz = random() * 4;
		// Skip the ember over the right leg after consuming its random values.
		if (i === 49) continue;
		chips.push({
			hot: i % 6 === 1,
			position: [x, y - 1.34, z],
			scale: [radius * 0.76, radius * 1.34, radius],
			rotation: [rx, ry, rz],
		});
	}
	return chips;
}

let cachedSceneData: BasaltSceneData | undefined;

function getSceneData(): BasaltSceneData {
	cachedSceneData ??= {
		strata: [0, 1, 2, 3].map((level) => stratumData(level)),
		chips: buildChips(),
		extent: 1.98,
		baseRotation: [0.235, -0.285],
		hasCaldera: true,
	};
	return cachedSceneData;
}

export function createBasalt(canvas: HTMLCanvasElement): BasaltModel {
	return createBasaltScene(canvas, getSceneData());
}
