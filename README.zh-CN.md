<div align="center">

# Caldera

基于 [Astro](https://astro.build) 的静态博客。

[![Astro](https://img.shields.io/badge/Astro-5-1d1e21?style=flat-square&logo=astro&logoColor=white)](https://astro.build/)
[![Three.js](https://img.shields.io/badge/Three.js-WebGL2-1d1e21?style=flat-square&logo=threedotjs&logoColor=white)](https://threejs.org/)
[![License](https://img.shields.io/badge/License-MIT-1d1e21?style=flat-square)](LICENSE)

[English](README.md) · **简体中文**

<br />

[![Caldera 在线示例](docs/demo.jpg)](https://anpierr.com/)

在线示例：[anpierr.com](https://anpierr.com/)

</div>

## 包含内容

- **A–Z 3D 字母**：26 个字母的程序化玄武岩几何与 GLSL 熔岩着色器，按字母拆包、按需渲染。
- **页面**：文章归档（支持分类筛选）、可拖拽相册、友链、关于、404，自带 RSS（`/rss.xml`）和 Sitemap。
- **写作**：支持 KaTeX 公式、Expressive Code 代码块、Callout / GitHub 提示块、`::github{repo="owner/repo"}` 卡片、跟随高亮目录和 PhotoSwipe 灯箱。
- **交互**：明暗切换、中英界面切换、View Transitions 页面过渡。
- **纯静态**：不依赖后端或数据库，`dist/` 可直接部署到 Cloudflare Pages、Vercel、Netlify、GitHub Pages 或任意静态托管。

## 本地运行

需要 Node.js 22+ 和 pnpm。

```sh
pnpm install
pnpm dev
```

构建与预览：

```sh
pnpm build
pnpm preview
```

## 配置

编辑 [`src/config.ts`](src/config.ts)：

```ts
export const siteConfig = {
  site: "https://example.com",
  title: "Caldera", // 自动选用字母 C
  description: "Caldera Blog",
  lang: "en", // "en" | "zh-CN"
  brand: {
    logo: "", // 留空默认使用 /basalt/{a-z}.webp
    sculptureLetter: "auto", // "auto" 或指定 "A"–"Z"
    replaceInitialWithLogo: true,
    sculptureLabel: "",
  },
};
```

中文站名可手动指定 `brand.sculptureLetter`（不填默认回退到 `"A"`）。

## 内容目录

- `src/content/posts/<slug>/index.md` — 文章（加 `draft: true` 仅在开发时显示）
- `src/content/pictures/index.yaml` — 相册（对应 `public/photos/` 或完整图片 URL）
- `src/content/friends/index.md` — 友链
- `src/content/about/index.md` — 关于页正文、链接与 `avatar.png`

## 常用命令

```sh
pnpm dev         # 启动开发服务器
pnpm build       # 构建静态文件到 dist/
pnpm preview     # 本地预览构建产物
pnpm check       # astro check
pnpm type-check  # tsc --noEmit --isolatedDeclarations
pnpm lint        # biome check --write
pnpm test        # node --test
```

## 协议

- 代码：[MIT](LICENSE)
- `B–Z` 字母轮廓参考 Inter Bold 比例，遵循 SIL OFL（[`src/scripts/basalt/INTER-OFL.txt`](src/scripts/basalt/INTER-OFL.txt)）。
