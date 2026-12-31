import { type Locale, siteConfig } from "@/config";
import { applyLocale, getLocale } from "@/i18n";

function control<T extends HTMLElement = HTMLElement>(
	selector: string,
	scope: ParentNode = document,
): T {
	const element = scope.querySelector<T>(selector);
	if (!element) throw new Error(`缺少页面控件 ${selector}`);
	return element;
}

const root = document.documentElement;
let activeTransition: Promise<void> = Promise.resolve();

export function waitForViewTransition(): Promise<void> {
	return activeTransition;
}

function setLocale(next: Locale) {
	applyLocale(document, next);
	try {
		localStorage.setItem(siteConfig.i18n.storageKey, next);
	} catch {
		// Ignore storage restrictions in private browsing modes.
	}
	document.dispatchEvent(new CustomEvent(siteConfig.i18n.changeEventName, { detail: next }));
}

function clearTransitionNames(doc: Document = document) {
	for (const el of doc.querySelectorAll<HTMLElement>("[data-post-key], [data-section-label]")) {
		el.style.viewTransitionName = "";
	}
}

function sectionTransitionLabel(from: URL, to: URL): string | null {
	const fromSection = from.pathname.replace(/^\/|\/$/g, "");
	const toSection = to.pathname.replace(/^\/|\/$/g, "");
	if (from.pathname === "/" && siteConfig.nav.some((item) => item.id === toSection)) {
		return `label-${toSection}`;
	}
	if (to.pathname === "/" && siteConfig.nav.some((item) => item.id === fromSection)) {
		return `label-${fromSection}`;
	}
	return null;
}

function postTransitionPath(from: URL, to: URL): string | null {
	if (from.pathname === "/archive/" && to.pathname.startsWith("/posts/")) return to.pathname;
	if (from.pathname.startsWith("/posts/") && to.pathname === "/archive/") return from.pathname;
	return null;
}

function findPostTitle(doc: Document, postPath: string, toUrl: URL): HTMLElement | null {
	const heading = doc.querySelector<HTMLElement>(".reading header h1[data-post-key]");
	if (heading) return heading;
	const category = toUrl.searchParams.get("category")?.toLowerCase() || "";
	for (const row of doc.querySelectorAll<HTMLAnchorElement>(".post-list a.row")) {
		if (row.hidden) continue;
		if (category && row.dataset.category?.toLowerCase() !== category) continue;
		const href = row.getAttribute("href");
		if (href && new URL(href, location.origin).pathname === postPath) {
			return row.querySelector<HTMLElement>("[data-post-key]");
		}
	}
	return null;
}

function markTransitionTargets(doc: Document, from: URL, to: URL, pageUrl: URL) {
	const sectionLabel = sectionTransitionLabel(from, to);
	if (sectionLabel) {
		const el = doc.querySelector<HTMLElement>(`[data-section-label="${sectionLabel}"]`);
		if (el) el.style.viewTransitionName = sectionLabel;
	}
	const postPath = postTransitionPath(from, to);
	if (postPath) {
		const el = findPostTitle(doc, postPath, pageUrl);
		if (el?.dataset.postKey) el.style.viewTransitionName = el.dataset.postKey;
	}
}

document.addEventListener("astro:before-preparation", (ev) => {
	clearTransitionNames(document);
	markTransitionTargets(document, ev.from, ev.to, ev.from);
});

document.addEventListener("astro:before-swap", (ev) => {
	ev.newDocument.documentElement.dataset.theme = root.dataset.theme;
	applyLocale(ev.newDocument, getLocale());
	markTransitionTargets(ev.newDocument, ev.from, ev.to, ev.to);
	activeTransition = ev.viewTransition.finished.catch(() => {});
	ev.viewTransition.finished.finally(() => clearTransitionNames(document));
});

document.addEventListener("astro:page-load", () => {
	applyLocale(document, getLocale());
});

const langToggle = document.querySelector<HTMLButtonElement>("#lang");
if (langToggle) {
	langToggle.onclick = () => {
		setLocale(getLocale() === "en" ? "zh-CN" : "en");
	};
}

control("#theme").onclick = async (e) => {
	const change = () => {
		const theme = root.dataset.theme === "dark" ? "light" : "dark";
		root.dataset.theme = theme;
		try {
			localStorage.setItem(siteConfig.theme.storageKey, theme);
		} catch {
			// Ignore storage restrictions in private browsing modes.
		}
	};
	if (!document.startViewTransition || matchMedia("(prefers-reduced-motion:reduce)").matches)
		return change();
	root.classList.add("switching");
	const trans = document.startViewTransition(change);
	trans.finished.finally(() => root.classList.remove("switching"));
	await trans.ready;
	const x = e.clientX,
		y = e.clientY;
	const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
	root.animate(
		{
			clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`],
		},
		{ duration: 440, easing: "ease-out", pseudoElement: "::view-transition-new(root)" },
	);
};

applyLocale(document, getLocale());
