import type { BasaltLetter } from "./scripts/basalt/types";

export type ThemeMode = "light" | "dark";
export type Locale = "zh-CN" | "en";
export type SculptureLetterOption = "auto" | BasaltLetter;
export type Section = (typeof siteConfig.nav)[number]["id"];

export const siteConfig = {
	// 站点基础信息
	site: "https://example.com",
	title: "Caldera",
	subtitle: "Blog",
	description: "Caldera Blog",
	lang: "en" as Locale,
	favicon: "/mark.svg",
	// 留空时自动跟随首页火山字母使用 /basalt/{a-z}.webp
	ogImage: "",

	// 界面多语言切换（支持 zh-CN / en）
	i18n: {
		enableToggle: true,
		storageKey: "caldera-lang",
		changeEventName: "caldera:lang",
	},

	// 品牌与首页视觉
	brand: {
		// 留空时自动使用对应火山字母 /basalt/{a-z}.webp，也可填自定义图片路径
		logo: "",
		// 首页 3D 火山字母："auto" 自动提取站点标题首个英文字母（A-Z），也可手动指定 "A"-"Z"
		sculptureLetter: "auto" as SculptureLetterOption,
		// 为 true 时，内页左上角用 logo 替换站点标题首字符（适合首字母图形化站点）
		replaceInitialWithLogo: true,
		// 留空时按当前字母自动生成 "旋转火山 X" / "Rotate volcanic sculpture X"
		sculptureLabel: "",
	},

	// 主题与配色
	theme: {
		default: "light" as ThemeMode,
		storageKey: "caldera-theme",
		colors: {
			accent: "#f44b1c",
			primaryLight: "#c93b0e",
			primaryDark: "#ff875f",
		},
	},

	// 导航栏目（同步用于首页、顶栏与分栏页）
	nav: [
		{ id: "archive", label: "文章", en: "Articles" },
		{ id: "pictures", label: "相册", en: "Gallery" },
		{ id: "friends", label: "友链", en: "Friends" },
		{ id: "about", label: "关于", en: "About" },
	],

	// 页脚
	footer: {
		copyright: "Caldera",
	},

	// 文章与代码块
	posts: {
		defaultCategory: "Uncategorized",
	},
	code: {
		themes: ["github-light", "github-dark"],
		copyButtonTooltip: "Copy code",
		copyButtonCopied: "Copied",
	},

	// 文章外链图片本地回退与尺寸缓存（留空 remoteBaseUrl 可关闭）
	images: {
		remoteBaseUrl: "",
		localDir: "/figures/",
		dimensionsCachePath: "src/plugins/image-dimensions.json",
	},
} as const;

const BASALT_LETTER_PATTERN = /[A-Z]/;

export function resolveSculptureLetter(
	title: string = siteConfig.title,
	option: SculptureLetterOption = siteConfig.brand.sculptureLetter,
): BasaltLetter {
	if (option !== "auto") return option;
	const match = BASALT_LETTER_PATTERN.exec(title.toUpperCase());
	return (match?.[0] as BasaltLetter | undefined) ?? "A";
}

export function resolveBrandLogo(letter: BasaltLetter = resolveSculptureLetter()): string {
	return siteConfig.brand.logo || `/basalt/${letter.toLowerCase()}.webp`;
}

export function resolveOgImage(letter: BasaltLetter = resolveSculptureLetter()): string {
	return siteConfig.ogImage || `/basalt/${letter.toLowerCase()}.webp`;
}

export function shouldReplaceInitialWithLogo(
	title: string = siteConfig.title,
	letter: BasaltLetter = resolveSculptureLetter(),
): boolean {
	if (!siteConfig.brand.replaceInitialWithLogo) return false;
	return title.length > 0 && title[0].toUpperCase() === letter;
}

export type BasaltGlyphBounds = readonly [number, number, number, number];

// Tight core rock margins [left, right, top, bottom] inside each 1:1 WebP frame (0..1).
const BASALT_GLYPH_BOUNDS: Record<BasaltLetter, BasaltGlyphBounds> = {
	A: [0.1186, 0.132, 0.1082, 0.1268],
	B: [0.1607, 0.203, 0.1141, 0.1356],
	C: [0.1704, 0.1711, 0.1259, 0.1385],
	D: [0.1348, 0.1785, 0.1141, 0.1356],
	E: [0.1948, 0.24, 0.1141, 0.1326],
	F: [0.1993, 0.2459, 0.1141, 0.137],
	G: [0.1681, 0.1622, 0.1267, 0.1378],
	H: [0.1326, 0.1711, 0.1141, 0.1363],
	I: [0.3052, 0.3067, 0.1178, 0.1326],
	J: [0.2467, 0.24, 0.1326, 0.1393],
	K: [0.1259, 0.1844, 0.1141, 0.1356],
	L: [0.2074, 0.2541, 0.1141, 0.1326],
	M: [0.0719, 0.1111, 0.1207, 0.1415],
	N: [0.1252, 0.1652, 0.1141, 0.1356],
	O: [0.1578, 0.1511, 0.1281, 0.1393],
	P: [0.1674, 0.2163, 0.1141, 0.1363],
	Q: [0.1778, 0.1763, 0.1274, 0.14],
	R: [0.1548, 0.2178, 0.1141, 0.1356],
	S: [0.2089, 0.2096, 0.1274, 0.1378],
	T: [0.1904, 0.1889, 0.1141, 0.1363],
	U: [0.1867, 0.1852, 0.1141, 0.1393],
	V: [0.1489, 0.1556, 0.1141, 0.1356],
	W: [0.1259, 0.1289, 0.123, 0.1407],
	X: [0.1659, 0.1659, 0.1141, 0.1348],
	Y: [0.1637, 0.1696, 0.1141, 0.1363],
	Z: [0.2067, 0.2096, 0.1141, 0.1326],
};

export function resolveGlyphBounds(
	letter: BasaltLetter = resolveSculptureLetter(),
): BasaltGlyphBounds {
	return BASALT_GLYPH_BOUNDS[letter];
}
