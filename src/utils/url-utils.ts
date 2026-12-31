export function url(path: string): string {
	const base = import.meta.env.BASE_URL.replace(/\/$/, "");
	return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

export function postUrl(slug: string): string {
	return url(`/posts/${slug}/`);
}

export function categoryUrl(category: string): string {
	return `${url("/archive/")}?category=${encodeURIComponent(category)}`;
}

export function postKey(slug: string): string {
	const codepoints = Array.from(slug, (c) => c.codePointAt(0)?.toString(16));
	return `post-${codepoints.join("-")}`;
}
