import { type CollectionEntry, getCollection } from "astro:content";

type Post = CollectionEntry<"posts">;
let published: Promise<Post[]> | undefined;

// Markdown calendar dates are parsed at UTC midnight, regardless of the build host.
export function postDate(day: Date, separator: "-" | "." = "-"): string {
	const year = day.getUTCFullYear();
	const month = day.getUTCMonth() + 1;
	const date = day.getUTCDate();
	return [
		String(year).padStart(4, "0"),
		String(month).padStart(2, "0"),
		String(date).padStart(2, "0"),
	].join(separator);
}

async function readPosts(): Promise<Post[]> {
	const entries = await getCollection("posts", ({ data }) => import.meta.env.DEV || !data.draft);
	return entries.sort(
		(left, right) => right.data.published.valueOf() - left.data.published.valueOf(),
	);
}

export function postsByDate(): Promise<Post[]> {
	if (import.meta.env.DEV) return readPosts();
	published ??= readPosts();
	return published;
}

export function postCategories(posts: Post[]): string[] {
	const unique = new Map<string, string>();
	for (const { data } of posts) {
		const key = data.category.toLowerCase();
		if (!unique.has(key)) unique.set(key, data.category);
	}
	const collator = new Intl.Collator("en", { sensitivity: "base" });
	return [...unique.values()].sort(collator.compare);
}
