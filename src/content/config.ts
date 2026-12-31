import { defineCollection, type ImageFunction, z } from "astro:content";
import { siteConfig } from "../config";

const metadata = z.object({
	title: z.string(),
	description: z.string().trim().min(1).optional(),
	published: z.date(),
	updated: z.date().optional(),
	draft: z.boolean().default(false),
	category: z
		.string()
		.nullish()
		.transform((name) => name?.trim().replace(/\s+/g, " ") || siteConfig.posts.defaultCategory),
});

const text = z.string().trim().min(1);
const website = text.url().regex(/^https?:\/\//i, "网址需要以 http:// 或 https:// 开头");
const media = z.union([website, text.regex(/^\/(?!\/).+/, "本地资源路径需要以 / 开头")]);

const about = defineCollection({
	type: "content",
	schema: ({ image }) =>
		z.object({
			name: text,
			avatar: image(),
			links: z.array(z.object({ name: text, icon: text, url: website })).default([]),
		}),
});

const friends = defineCollection({
	type: "content",
	schema: z.object({
		friends: z.array(
			z.object({
				title: text,
				siteurl: website,
				imgurl: media.optional(),
			}),
		),
	}),
});

const pictures = defineCollection({
	type: "data",
	schema: z.object({
		pictures: z.array(
			text.transform((path) => (path.includes("/") ? path : `/photos/${path}`)).pipe(media),
		),
	}),
});

const posts = defineCollection({ type: "content", schema: metadata });

// Keep the public collection types explicit for isolated declaration builds.
interface ContentData {
	posts: {
		title: string;
		description?: string;
		published: Date;
		updated?: Date;
		draft: boolean;
		category: string;
	};
	about: {
		name: string;
		avatar: z.infer<ReturnType<ImageFunction>>;
		links: { name: string; icon: string; url: string }[];
	};
	friends: { friends: { title: string; siteurl: string; imgurl?: string }[] };
	pictures: { pictures: string[] };
}

export const collections: {
	[K in keyof ContentData]: ReturnType<
		typeof defineCollection<z.ZodType<ContentData[K], z.ZodTypeDef, unknown>>
	>;
} = { posts, about, friends, pictures };
