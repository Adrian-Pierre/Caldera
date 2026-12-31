import "photoswipe/style.css";
export function lightbox(parent: HTMLElement, selector: string): void {
	const images = Array.from(parent.querySelectorAll<HTMLImageElement>(selector));
	images.forEach((image, index) => {
		const target = image.closest<HTMLButtonElement>(".print") || image;
		target.onclick = async (e) => {
			e.preventDefault();
			if (!image.naturalWidth) return;
			const { default: PhotoSwipe } = await import("photoswipe");
			const gallery = new PhotoSwipe({
				dataSource: images.map((img) => ({
					src: img.currentSrc || img.src,
					width: img.naturalWidth || 1200,
					height: img.naturalHeight || 900,
					alt: img.alt,
					element: img,
				})),
				index,
				bgOpacity: 0.96,
				showHideAnimationType: matchMedia("(prefers-reduced-motion:reduce)").matches
					? "none"
					: "zoom",
			});
			gallery.on("gettingData", ({ data, index }) => {
				const img = images[index];
				if (img?.naturalWidth) {
					data.width = img.naturalWidth;
					data.height = img.naturalHeight;
				}
			});
			const destroy = () => gallery.destroy();
			document.addEventListener("astro:before-swap", destroy, { once: true });
			gallery.on("destroy", () => document.removeEventListener("astro:before-swap", destroy));
			gallery.init();
		};
	});
}

export function mountBoard(): void {
	const wall = document.querySelector<HTMLElement>(".gallery");
	if (!wall) return;
	const prints = Array.from(wall.querySelectorAll<HTMLElement>(".print"));
	let z = 1;
	for (const print of prints) {
		let x = 0,
			y = 0,
			dragged = false,
			downX = 0,
			downY = 0;
		print.onpointerdown = (e) => {
			dragged = false;
			downX = e.clientX;
			downY = e.clientY;
			print.setPointerCapture(e.pointerId);
			const [dx, dy] = print.style.translate.split(" ").map(parseFloat);
			x = e.clientX - (dx || 0);
			y = e.clientY - (dy || 0);
			print.style.zIndex = String(++z);
		};
		print.onpointermove = (e) => {
			if (!print.hasPointerCapture(e.pointerId) || !e.buttons) return;
			if (!dragged) {
				const dx = Math.abs(e.clientX - downX);
				const dy = Math.abs(e.clientY - downY);
				if (Math.hypot(dx, dy) < 5 || (e.pointerType === "touch" && dy > dx)) return;
			}
			dragged = true;
			const left = Math.max(
				-print.offsetLeft,
				Math.min(e.clientX - x, wall.clientWidth - print.offsetLeft - print.offsetWidth),
			);
			const top = Math.max(
				-print.offsetTop,
				Math.min(e.clientY - y, wall.clientHeight - print.offsetTop - print.offsetHeight),
			);
			print.style.translate = `${left}px ${top}px`;
		};
		print.addEventListener(
			"click",
			(e) => {
				if (dragged) {
					e.stopImmediatePropagation();
					dragged = false;
				}
			},
			true,
		);
	}
	lightbox(wall, "img");
}
