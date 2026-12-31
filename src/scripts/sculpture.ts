import { resolveSculptureLetter } from "@/config";
import type { BasaltLetter } from "./basalt/types";
import { waitForViewTransition } from "./interface";

const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const HINT_STORAGE_KEY = "caldera-sculpture-rotated";

let rotation = 0,
	tilt = 0,
	interacted = false;
let contourCache: HTMLCanvasElement | undefined;

try {
	interacted = sessionStorage.getItem(HINT_STORAGE_KEY) === "1";
} catch {
	// Keep in-memory state when sessionStorage is unavailable.
}

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

function contours(canvas: HTMLCanvasElement) {
	const ctx = canvas.getContext("2d");
	if (!ctx) return;
	canvas.width = 1800;
	canvas.height = 1536;
	if (!contourCache) {
		const offscreen = document.createElement("canvas");
		offscreen.width = 1800;
		offscreen.height = 1536;
		const octx = offscreen.getContext("2d");
		if (!octx) return;
		octx.translate(900, 768);
		octx.strokeStyle = "#808080";
		octx.lineWidth = 1.1;
		for (let i = 0; i < 45; i++) {
			const r = 252 + i * 15;
			octx.beginPath();
			for (let k = 0; k <= 480; k++) {
				const a = (k * Math.PI) / 240;
				const off =
					39 * Math.sin(a * 3 + i * 0.045) +
					29 * Math.cos(a * 5 + 0.3) +
					11 * Math.cos(a * 9 + i * 0.13) +
					6 * Math.sin(a * 14 - i * 0.05);
				octx.lineTo(Math.cos(a) * (r + off) * 1.17, Math.sin(a) * (r + off) * 0.83);
			}
			octx.closePath();
			octx.stroke();
		}
		contourCache = offscreen;
	}
	ctx.drawImage(contourCache, 0, 0);
}

export async function mountSculpture(stage: HTMLElement): Promise<void> {
	const canvas = stage.querySelector<HTMLCanvasElement>("#basalt");
	if (!canvas) return;
	const hint = stage.querySelector<HTMLElement>(".sculpture-hint");
	const terrain = stage.querySelector<HTMLCanvasElement>(".terrain");
	if (terrain && contourCache) contours(terrain);
	const basaltModulePromise = import("./basalt");
	// Wait for any active View Transition to finish so WebGL setup never stalls the fly-back animation.
	await waitForViewTransition();
	if (!stage.isConnected) return;
	const controller = new AbortController(),
		opts = { signal: controller.signal };
	if (terrain && !contourCache) contours(terrain);
	if (
		!canvas.getContext("webgl2", {
			alpha: true,
			antialias: true,
			preserveDrawingBuffer: true,
		})
	) {
		canvas.hidden = true;
		return;
	}
	const rawLetter = canvas.dataset.letter?.toUpperCase();
	const letter: BasaltLetter =
		rawLetter && /^[A-Z]$/.test(rawLetter) ? (rawLetter as BasaltLetter) : resolveSculptureLetter();
	const { loadBasalt } = await basaltModulePromise;
	const model = await loadBasalt(canvas, letter);
	if (!stage.isConnected) {
		model.dispose();
		return;
	}
	let angle = rotation,
		pitch = tilt,
		frame = 0,
		selection = -1;
	const levels = [0, 0, 0, 0];

	function markInteracted() {
		if (interacted) return;
		interacted = true;
		hint?.removeAttribute("data-visible");
		try {
			sessionStorage.setItem(HINT_STORAGE_KEY, "1");
		} catch {
			// Ignore storage restrictions.
		}
	}

	function redraw() {
		frame = 0;
		let again = false;
		function ease(a: number, b: number) {
			if (reduced.matches || Math.abs(a - b) < 0.001) return b;
			again = true;
			return a + (b - a) * 0.24;
		}
		angle = ease(angle, rotation);
		pitch = ease(pitch, tilt);
		for (let i = 0; i < 4; i++) levels[i] = ease(levels[i], selection === 3 - i ? 1 : 0);
		model.draw(angle, pitch, levels);
		if (again) schedule();
	}
	function schedule() {
		if (!frame) frame = requestAnimationFrame(redraw);
	}
	function rotate(deg: number, p: number) {
		const next = deg > 180 ? deg - 360 : deg < -180 ? deg + 360 : deg;
		rotation = (next * Math.PI) / 180;
		if (Math.abs(angle - rotation) > Math.PI) angle += Math.sign(rotation - angle) * Math.PI * 2;
		tilt = clamp(p, -0.38, 0.84);
		const label = String(Math.round(next));

		canvas?.setAttribute("aria-valuenow", label);

		schedule();
	}
	let drag: { id: number; x: number; y: number } | null = null;
	canvas.addEventListener(
		"pointerdown",
		(ev) => {
			if (drag || !ev.isPrimary || ev.button !== 0) return;
			canvas.setPointerCapture(ev.pointerId);
			drag = { id: ev.pointerId, x: ev.clientX, y: ev.clientY };
		},
		opts,
	);
	canvas.addEventListener(
		"pointermove",
		(ev) => {
			if (!drag || drag.id !== ev.pointerId || !(ev.buttons & 1)) return;
			const dx = ev.clientX - drag.x;
			const dy = ev.clientY - drag.y;
			if (!dx && !dy) return;
			drag.x = ev.clientX;
			drag.y = ev.clientY;
			markInteracted();
			rotate((angle * 180) / Math.PI + dx * 0.56, pitch + dy * 0.006);
			// Follow the pointer directly so no easing remains after release.
			angle = rotation;
			pitch = tilt;
		},
		opts,
	);
	function endDrag(ev: PointerEvent) {
		if (drag?.id === ev.pointerId) drag = null;
	}
	canvas.addEventListener("pointerup", endDrag, opts);
	canvas.addEventListener("pointercancel", endDrag, opts);
	canvas.addEventListener("lostpointercapture", endDrag, opts);
	canvas.addEventListener("dblclick", () => rotate(0, 0), opts);
	canvas.addEventListener(
		"keydown",
		(e) => {
			if (e.key === "Home") {
				e.preventDefault();
				rotate(0, 0);
				return;
			}
			if (!e.key.startsWith("Arrow")) return;
			e.preventDefault();
			markInteracted();
			const sign = e.key === "ArrowLeft" || e.key === "ArrowDown" ? -1 : 1;
			rotate((rotation * 180) / Math.PI + sign * 10, tilt);
		},
		opts,
	);

	for (const el of document.querySelectorAll<HTMLElement>("[data-layer]")) {
		const select = () => {
			selection = Number(el.dataset.layer);
			schedule();
		};
		const clear = () => {
			selection = -1;
			schedule();
		};
		el.addEventListener("pointerenter", select, opts);
		el.addEventListener("focus", select, opts);
		el.addEventListener("pointerleave", clear, opts);
		el.addEventListener("blur", clear, opts);
	}
	const observer = new ResizeObserver(() => {
		model.resize();
		schedule();
	});
	observer.observe(canvas);
	model.resize();
	rotate((rotation * 180) / Math.PI, tilt);
	model.draw(angle, pitch, levels);
	canvas.classList.add("ready");
	if (!interacted) hint?.setAttribute("data-visible", "");

	canvas.addEventListener(
		"webglcontextlost",
		() => {
			canvas.classList.remove("ready");
		},
		opts,
	);
	document.addEventListener(
		"astro:before-swap",
		() => {
			observer.disconnect();
			cancelAnimationFrame(frame);
			controller.abort();
			model.dispose();
		},
		{ once: true },
	);
}
