import sitemap from "@astrojs/sitemap";
import { pluginCollapsibleSections } from "@expressive-code/plugin-collapsible-sections";
import { pluginLineNumbers } from "@expressive-code/plugin-line-numbers";
import { defineConfig } from "astro/config";
import expressiveCode, { pluginFramesTexts } from "astro-expressive-code";
import icon from "astro-icon";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypeExternalLinks from "rehype-external-links";
import rehypeKatex from "rehype-katex";
import rehypeSlug from "rehype-slug";
import remarkDirective from "remark-directive";
import githubAlerts from "remark-github-admonitions-to-directives";
import remarkMath from "remark-math";
import { siteConfig } from "./src/config.ts";
import { articleMarkdown } from "./src/plugins/article-markdown.mjs";
import { rehypeImages } from "./src/plugins/rehype-images.mjs";

pluginFramesTexts.overrideTexts(siteConfig.lang, {
	copyButtonTooltip: siteConfig.code.copyButtonTooltip,
	copyButtonCopied: siteConfig.code.copyButtonCopied,
});

const code = expressiveCode({
	themes: [...siteConfig.code.themes],
	themeCssSelector: ({ type }) => `[data-theme="${type}"]`,
	useDarkModeMediaQuery: false,
	defaultLocale: siteConfig.lang,
	emitExternalStylesheet: false,
	plugins: [pluginLineNumbers(), pluginCollapsibleSections()],
	defaultProps: { wrap: true, overridesByLang: { shellsession: { showLineNumbers: false } } },
	styleOverrides: {
		codeBackground: "var(--paper)",
		codeFontFamily: "var(--mono)",
		codeFontSize: "0.875rem",
		borderRadius: "7px",
		borderColor: "transparent",
		frames: {
			editorBackground: "var(--paper)",
			terminalBackground: "var(--paper)",
			editorTabBarBackground: "var(--page)",
			editorActiveTabBackground: "transparent",
			editorActiveTabIndicatorBottomColor: "transparent",
			editorActiveTabIndicatorTopColor: "transparent",
			editorTabBarBorderBottomColor: "var(--line)",
		},
		textMarkers: { delHue: 0, insHue: 150, markHue: 36 },
	},
});

const anchors = {
	behavior: "append",
	properties: { className: ["anchor"] },
	content: { type: "text", value: "#" },
};

export default defineConfig({
	site: siteConfig.site,
	trailingSlash: "always",
	devToolbar: { enabled: false },
	integrations: [icon(), code, sitemap()],
	markdown: {
		remarkPlugins: [remarkMath, remarkDirective, githubAlerts, articleMarkdown],
		rehypePlugins: [
			[rehypeImages, siteConfig.images],
			rehypeKatex,
			rehypeSlug,
			[rehypeExternalLinks, { target: "_blank", rel: ["noopener", "noreferrer"] }],
			[rehypeAutolinkHeadings, anchors],
		],
	},
});
