export type BasaltLetter =
	| "A"
	| "B"
	| "C"
	| "D"
	| "E"
	| "F"
	| "G"
	| "H"
	| "I"
	| "J"
	| "K"
	| "L"
	| "M"
	| "N"
	| "O"
	| "P"
	| "Q"
	| "R"
	| "S"
	| "T"
	| "U"
	| "V"
	| "W"
	| "X"
	| "Y"
	| "Z";

export interface BasaltModel {
	resize(): void;
	draw(yaw: number, pitch: number, levels: number[]): void;
	dispose(): void;
}

export interface BasaltGlyph {
	readonly width: number;
	readonly seams: readonly [number, number, number, number, number];
	readonly outline: string;
}
