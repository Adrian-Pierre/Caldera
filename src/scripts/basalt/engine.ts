/**
 * Shared volcanic basalt contour mesher for letters B–Z.
 * Glyph outlines use Inter Bold proportions, adjusted for this series.
 * See INTER-OFL.txt in this directory for the Inter font license.
 */
import {
	type BasaltSceneData,
	type CachedChip,
	type CachedStratum,
	createBasaltScene,
	createSeededRandom,
	DEPTH,
	noise,
	ORIGIN_Y,
} from "./scene";
import type { BasaltGlyph, BasaltModel } from "./types";

type Point = [number, number, number];
type XY = [number, number];
type Edge = { a: XY; b: XY; hole: boolean };
type Span = { left: Edge; right: Edge };

const EPS = 1e-7;
const MESH_STEP = 0.014;
const Z_STEPS = 48;

const unique = (xs: number[]) =>
	xs.sort((a, b) => a - b).filter((x, i, a) => !i || x - a[i - 1] > EPS);

function buildProfile(glyph: BasaltGlyph) {
	const { width, seams, outline } = glyph;
	const contours = outline.split("|").map((ring) =>
		ring.split(" ").map((pair) => {
			const [x, y] = pair.split(",").map(Number);
			return [(x / 100 - 0.5) * width, (1 - y / 100) * seams[4]] as XY;
		}),
	);
	const edges: Edge[] = contours.flatMap((ring, i) =>
		ring.map((a, j) => ({ a, b: ring[(j + 1) % ring.length], hole: i > 0 })),
	);
	const xAt = ({ a, b }: Edge, y: number) => a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]);
	const spans = (mid: number): Span[] => {
		const hits = edges
			.filter(({ a, b }) => mid > Math.min(a[1], b[1]) && mid < Math.max(a[1], b[1]))
			.sort((a, b) => xAt(a, mid) - xAt(b, mid));
		const out: Span[] = [];
		for (let i = 0; i + 1 < hits.length; i += 2) out.push({ left: hits[i], right: hits[i + 1] });
		return out;
	};
	return { edges, xAt, spans };
}

function stratumData(
	level: number,
	seams: readonly [number, number, number, number, number],
	p: ReturnType<typeof buildProfile>,
): CachedStratum {
	const low = seams[level];
	const high = seams[level + 1];
	const coords: number[] = [];
	const attributes: number[] = [];
	const indices: number[] = [];

	function vertex(x: number, y: number, z: number, heat = 0, nightRim = 1) {
		// Original four-scale displacement; reduced global tilt keeps letterforms regular.
		const f = (s: number, offset: number) => noise.noise(x * s + 17, y * s + offset, z * s + 5);
		const warp = (offset: number) =>
			f(4, offset) * 0.051 + f(11, offset) * 0.028 + f(25, offset) * 0.017 + f(68, offset) * 0.009;
		const t = y - low;
		const b = high - y;
		const fault = (a: number) =>
			0.072 * noise.noise(x * 1.94, a * 4.1, z * 2.6) +
			0.022 * noise.noise(x * 9, a * 8, z * 7) +
			x * 0.028 * Math.cos(a * 3.3);
		const yy = y + (fault(low) * b + fault(high) * t) / (high - low) + warp(2) * 0.72;
		const id = coords.length / 3;
		coords.push(x + warp(7) * 0.8, yy - ORIGIN_Y, z + warp(11));
		attributes.push(level > 0 ? t : 2, level < 3 ? b : 2, heat, nightRim);
		return id;
	}

	// The fixed world grid and contour intersections make matching panel edges
	// use the same samples, even where a counter opens inside a horizontal band.
	function rowXs(y: number, l: number, r: number) {
		if (r - l < EPS) return [(r + l) * 0.5];
		const x = [l, r];
		for (let i = Math.ceil(l / MESH_STEP); i * MESH_STEP < r; i++) x.push(i * MESH_STEP);
		for (const e of p.edges) {
			if (Math.abs(e.a[1] - e.b[1]) < EPS) {
				if (Math.abs(y - e.a[1]) < EPS) x.push(e.a[0], e.b[0]);
			} else if (y >= Math.min(e.a[1], e.b[1]) - EPS && y <= Math.max(e.a[1], e.b[1]) + EPS) {
				x.push(p.xAt(e, y));
			}
		}
		return unique(
			x.filter((v) => v >= l - EPS && v <= r + EPS).map((v) => Math.max(l, Math.min(r, v))),
		);
	}

	const zs = Array.from({ length: Z_STEPS + 1 }, (_, i) => ((i / Z_STEPS) * 2 - 1) * DEPTH);

	function grid(
		us: number[],
		vs: number[],
		point: (u: number, v: number) => Point,
		heat = 0,
		night = 1,
	) {
		const start = coords.length / 3;
		for (const v of vs) for (const u of us) vertex(...point(u, v), heat, night);
		for (let j = 0; j < vs.length - 1; j++) {
			for (let i = 0; i < us.length - 1; i++) {
				const k = start + j * us.length + i;
				indices.push(k, k + 1, k + us.length, k + 1, k + us.length, k + us.length + 1);
			}
		}
	}

	function strip(a: number[], b: number[], y0: number, y1: number, z: number) {
		const u = a.map((x) => vertex(x, y0, z));
		const v = b.map((x) => vertex(x, y1, z));
		let i = 0;
		let j = 0;
		// Zipper triangulation permits unequal row counts without T-junctions.
		const frac = (arr: number[], k: number) =>
			arr.length < 2 ? 1 : (arr[k] - arr[0]) / (arr[arr.length - 1] - arr[0]);
		while (i < a.length - 1 || j < b.length - 1) {
			if (j === b.length - 1 || (i < a.length - 1 && frac(a, i + 1) <= frac(b, j + 1))) {
				indices.push(u[i], u[i + 1], v[j]);
				i++;
			} else {
				indices.push(u[i], v[j + 1], v[j]);
				j++;
			}
		}
	}

	const knots = unique([
		low,
		high,
		...p.edges.flatMap((e) => [e.a[1], e.b[1]]).filter((y) => y > low + EPS && y < high - EPS),
	]);
	for (let k = 0; k < knots.length - 1; k++) {
		const a = knots[k];
		const b = knots[k + 1];
		const n = Math.ceil((b - a) / MESH_STEP);
		for (let i = 0; i < n; i++) {
			const y0 = a + ((b - a) * i) / n;
			const y1 = a + ((b - a) * (i + 1)) / n;
			for (const s of p.spans((y0 + y1) / 2)) {
				const l0 = p.xAt(s.left, y0);
				const r0 = p.xAt(s.right, y0);
				const l1 = p.xAt(s.left, y1);
				const r1 = p.xAt(s.right, y1);
				const x0 = rowXs(y0, l0, r0);
				const x1 = rowXs(y1, l1, r1);
				for (const z of [-DEPTH, DEPTH]) strip(x0, x1, y0, y1, z);
				for (const e of [s.left, s.right]) {
					grid(zs, [y0, y1], (z, y) => [p.xAt(e, y), y, z], 0, e.hole ? 0 : 1);
				}
			}
		}
	}

	// Actual horizontal outline edges (bars, shoulders and inner counters).
	for (const e of p.edges) {
		const y = e.a[1];
		if (Math.abs(e.b[1] - y) > EPS || y <= low + EPS || y >= high - EPS) continue;
		grid(
			rowXs(y, Math.min(e.a[0], e.b[0]), Math.max(e.a[0], e.b[0])),
			zs,
			(x, z) => [x, y, z],
			0,
			e.hole ? 0 : 1,
		);
	}

	// Close each fault face and the exterior top and bottom.
	for (const y of [low, high]) {
		const inside = y === low ? y + EPS : y - EPS;
		for (const s of p.spans(inside)) {
			const l = p.xAt(s.left, y);
			const r = p.xAt(s.right, y);
			if (r - l < EPS) continue;
			grid(rowXs(y, l, r), zs, (x, z) => [x, y, z], level === 3 && y === high ? 0 : 0.12);
		}
	}

	return {
		positions: new Float32Array(coords),
		faults: new Float32Array(attributes),
		indices: new Uint32Array(indices),
	};
}

function buildChips(glyph: BasaltGlyph, shape: ReturnType<typeof buildProfile>): CachedChip[] {
	const random = createSeededRandom();
	const chips: CachedChip[] = [];
	for (let i = 0; i < 142; i++) {
		const y = random() * 2.82;
		const direction = i % 2 ? 1 : -1;
		const sy = Math.max(EPS, Math.min(glyph.seams[4] - EPS, y));
		const spans = shape.spans(sy);
		const edge = spans.length
			? direction < 0
				? shape.xAt(spans[0].left, sy)
				: shape.xAt(spans[spans.length - 1].right, sy)
			: direction * glyph.width * 0.5;
		const x = edge + (0.04 + 0.48 * random() ** 1.65) * direction;
		const z = (random() - 0.5) * 0.88;
		const rawRadius = 0.004 + random() ** 5 * 0.036;
		const isHot = i % 6 === 1;
		// Keep only tiny red embers; never display large glowing fragments.
		const radius = isHot ? Math.min(rawRadius, 0.006) : rawRadius;
		chips.push({
			hot: isHot,
			position: [x, y - 1.34, z],
			scale: [radius * 0.76, radius * 1.34, radius],
			rotation: [random() * 4, random() * 4, random() * 4],
		});
	}
	return chips;
}

const sceneCache = new WeakMap<BasaltGlyph, BasaltSceneData>();

function getSceneData(glyph: BasaltGlyph): BasaltSceneData {
	const cached = sceneCache.get(glyph);
	if (cached) return cached;
	const shape = buildProfile(glyph);
	const data: BasaltSceneData = {
		strata: [0, 1, 2, 3].map((level) => stratumData(level, glyph.seams, shape)),
		chips: buildChips(glyph, shape),
		// Keep the same framing as the original homepage. W/M get a small margin.
		extent: Math.max(1.98, glyph.width * 0.5 + 0.53),
		baseRotation: [0.13, -0.17],
		hasCaldera: false,
	};
	sceneCache.set(glyph, data);
	return data;
}

export function createGlyphBasalt(canvas: HTMLCanvasElement, glyph: BasaltGlyph): BasaltModel {
	return createBasaltScene(canvas, getSceneData(glyph));
}
