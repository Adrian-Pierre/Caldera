import { type Locale, resolveSculptureLetter, type Section, siteConfig } from "@/config";

const sculptureLetter = resolveSculptureLetter();

const navZh = Object.fromEntries(siteConfig.nav.map((item) => [item.id, item.label])) as Record<
	Section,
	string
>;
const navEn = Object.fromEntries(siteConfig.nav.map((item) => [item.id, item.en])) as Record<
	Section,
	string
>;

export type MessageKey =
	| "nav.main"
	| "nav.homeAria"
	| "nav.archive"
	| "nav.pictures"
	| "nav.friends"
	| "nav.about"
	| "navSub.archive"
	| "navSub.pictures"
	| "navSub.friends"
	| "navSub.about"
	| "brand.sculpture"
	| "brand.dragHint"
	| "theme.toggle"
	| "lang.toggle"
	| "archive.categories"
	| "archive.all"
	| "posts.uncategorized"
	| "article.toc"
	| "article.tocNav"
	| "article.toTop"
	| "friends.exchange"
	| "notFound.back"
	| "code.copy"
	| "code.copied"
	| "callout.note"
	| "callout.tip"
	| "callout.important"
	| "callout.warning"
	| "callout.caution";

const zh: Record<MessageKey, string> = {
	"nav.main": "主导航",
	"nav.homeAria": `${siteConfig.title} 首页`,
	"nav.archive": navZh.archive,
	"nav.pictures": navZh.pictures,
	"nav.friends": navZh.friends,
	"nav.about": navZh.about,
	"navSub.archive": navEn.archive,
	"navSub.pictures": navEn.pictures,
	"navSub.friends": navEn.friends,
	"navSub.about": navEn.about,
	"brand.sculpture": siteConfig.brand.sculptureLabel || `旋转火山 ${sculptureLetter}`,
	"brand.dragHint": "拖动旋转",
	"theme.toggle": "切换明暗",
	"lang.toggle": "切换为英文",
	"archive.categories": "文章分类",
	"archive.all": "全部",
	"posts.uncategorized": "未分类",
	"article.toc": "目录",
	"article.tocNav": "文章目录",
	"article.toTop": "回到顶部",
	"friends.exchange": "交换友链",
	"notFound.back": "返回首页",
	"code.copy": "复制代码",
	"code.copied": "已复制",
	"callout.note": "提示",
	"callout.tip": "技巧",
	"callout.important": "重点",
	"callout.warning": "警告",
	"callout.caution": "注意",
};

const en: Record<MessageKey, string> = {
	"nav.main": "Primary navigation",
	"nav.homeAria": `${siteConfig.title} Home`,
	"nav.archive": navEn.archive,
	"nav.pictures": navEn.pictures,
	"nav.friends": navEn.friends,
	"nav.about": navEn.about,
	"navSub.archive": navZh.archive,
	"navSub.pictures": navZh.pictures,
	"navSub.friends": navZh.friends,
	"navSub.about": navZh.about,
	"brand.sculpture":
		siteConfig.brand.sculptureLabel || `Rotate volcanic sculpture ${sculptureLetter}`,
	"brand.dragHint": "Drag to rotate",
	"theme.toggle": "Toggle theme",
	"lang.toggle": "Switch to Chinese",
	"archive.categories": "Article categories",
	"archive.all": "All",
	"posts.uncategorized": siteConfig.posts.defaultCategory,
	"article.toc": "Contents",
	"article.tocNav": "Table of contents",
	"article.toTop": "Back to top",
	"friends.exchange": "Exchange Links",
	"notFound.back": "Back to Home",
	"code.copy": siteConfig.code.copyButtonTooltip,
	"code.copied": siteConfig.code.copyButtonCopied,
	"callout.note": "Note",
	"callout.tip": "Tip",
	"callout.important": "Important",
	"callout.warning": "Warning",
	"callout.caution": "Caution",
};

const messages: Record<Locale, Record<MessageKey, string>> = {
	"zh-CN": zh,
	en,
};

function normalizeLocale(value: string | null | undefined): Locale {
	return value === "en" ? "en" : "zh-CN";
}

export function getLocale(doc: Document = document): Locale {
	return normalizeLocale(doc.documentElement.dataset.lang ?? siteConfig.lang);
}

export function t(key: MessageKey, locale: Locale = siteConfig.lang): string {
	return messages[locale][key];
}

export function photoLabel(index: number, locale: Locale = siteConfig.lang): string {
	return locale === "en" ? `Photo ${index}` : `照片 ${index}`;
}

function isMessageKey(value: string): value is MessageKey {
	return Object.hasOwn(zh, value);
}

export function applyLocale(doc: Document, locale: Locale): void {
	const html = doc.documentElement;
	html.lang = locale;
	html.dataset.lang = locale;

	for (const el of doc.querySelectorAll<HTMLElement>("[data-i18n]")) {
		const key = el.dataset.i18n;
		if (key && isMessageKey(key)) el.textContent = t(key, locale);
	}
	for (const el of doc.querySelectorAll<HTMLElement>("[data-i18n-aria]")) {
		const key = el.dataset.i18nAria;
		if (key && isMessageKey(key)) el.setAttribute("aria-label", t(key, locale));
	}
	for (const el of doc.querySelectorAll<HTMLElement>("[data-i18n-title]")) {
		const key = el.dataset.i18nTitle;
		if (key && isMessageKey(key)) el.title = t(key, locale);
	}
	for (const el of doc.querySelectorAll<HTMLElement>("[data-i18n-sub]")) {
		el.lang = locale === "en" ? "zh-CN" : "en";
	}
	for (const el of doc.querySelectorAll<HTMLElement>("[data-i18n-photo]")) {
		const index = Number(el.dataset.i18nPhoto);
		if (!index) continue;
		const label = photoLabel(index, locale);
		el.setAttribute("aria-label", label);
		const img = el.querySelector("img");
		if (img) img.alt = label;
	}
	for (const button of doc.querySelectorAll<HTMLButtonElement>(".expressive-code .copy button")) {
		const copyText = t("code.copy", locale);
		button.title = copyText;
		button.setAttribute("aria-label", copyText);
		button.dataset.copied = t("code.copied", locale);
	}

	const titleKey = html.dataset.titleKey;
	if (titleKey && isMessageKey(titleKey)) {
		doc.title = `${t(titleKey, locale)} · ${siteConfig.title}`;
	}
}
