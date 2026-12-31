import rss from "@astrojs/rss";
import type { APIRoute } from "astro";
import MarkdownIt from "markdown-it";
import sanitize from "sanitize-html";
import { siteConfig } from "@/config";
import { postsByDate } from "@/utils/posts";
import { postUrl } from "@/utils/url-utils";

const markdown = new MarkdownIt();
const allowedTags = [...sanitize.defaults.allowedTags, "img"];

function feedBody(source: string): string {
	// XML 1.0 permits tabs, newlines and carriage returns in article text.
	const xmlText = source.replace(
		/[^\t\n\r\u0020-\u007e\u00a0-\ud7ff\ue000-\ufdcf\ufdf0-\ufffd\u{10000}-\u{10ffff}]/gu,
		"",
	);
	return sanitize(markdown.render(xmlText), { allowedTags });
}

export const GET: APIRoute = async ({ site }) => {
	const entries = await postsByDate();
	const items = entries.map(({ data, slug, body }) => ({
		title: data.title,
		description: data.description,
		pubDate: data.published,
		link: postUrl(slug),
		content: feedBody(body ?? ""),
	}));

	return rss({
		site: site ?? import.meta.env.SITE ?? siteConfig.site,
		title: siteConfig.title,
		description: siteConfig.description || siteConfig.subtitle,
		customData: `<language>${siteConfig.lang}</language>`,
		items,
	});
};
