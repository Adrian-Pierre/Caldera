import type { BasaltGlyph, BasaltLetter, BasaltModel } from "./types";

const glyphLoaders: Record<Exclude<BasaltLetter, "A">, () => Promise<{ glyph: BasaltGlyph }>> = {
	B: () => import("./letters/b"),
	C: () => import("./letters/c"),
	D: () => import("./letters/d"),
	E: () => import("./letters/e"),
	F: () => import("./letters/f"),
	G: () => import("./letters/g"),
	H: () => import("./letters/h"),
	I: () => import("./letters/i"),
	J: () => import("./letters/j"),
	K: () => import("./letters/k"),
	L: () => import("./letters/l"),
	M: () => import("./letters/m"),
	N: () => import("./letters/n"),
	O: () => import("./letters/o"),
	P: () => import("./letters/p"),
	Q: () => import("./letters/q"),
	R: () => import("./letters/r"),
	S: () => import("./letters/s"),
	T: () => import("./letters/t"),
	U: () => import("./letters/u"),
	V: () => import("./letters/v"),
	W: () => import("./letters/w"),
	X: () => import("./letters/x"),
	Y: () => import("./letters/y"),
	Z: () => import("./letters/z"),
};

export async function loadBasalt(
	canvas: HTMLCanvasElement,
	letter: BasaltLetter,
): Promise<BasaltModel> {
	if (letter === "A") {
		const { createBasalt } = await import("./letters/a");
		return createBasalt(canvas);
	}
	const [{ createGlyphBasalt }, { glyph }] = await Promise.all([
		import("./engine"),
		glyphLoaders[letter](),
	]);
	return createGlyphBasalt(canvas, glyph);
}
