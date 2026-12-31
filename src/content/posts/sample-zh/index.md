---
title: Caldera 示例文章
description: 基础配置与内置 Markdown 语法示例。
published: 2026-01-14
category: 指南
---

修改 `src/config.ts` 里的站点名和网址即可开始使用。这篇文章也顺带展示模板内置的 Markdown 语法。

## 基础配置

```ts title="src/config.ts"
export const siteConfig = {
  site: "https://example.com",
  title: "Caldera",
  description: "Caldera Blog",
  lang: "en",
  brand: {
    logo: "",
    sculptureLetter: "auto",
    replaceInitialWithLogo: true,
  },
};
```

:::tip[A–Z 火山字母]
把 `title` 改成任意英文站名（比如 `Atlas` 或 `Meridian`），首页 3D 雕塑、内页左上角图标和默认 OG 图都会自动切换。中文站名可以在 `brand.sculptureLetter` 手动指定字母。
:::

## 内容目录

| 路径 | 用途 |
| --- | --- |
| `src/content/posts/<slug>/index.md` | 文章（加 `draft: true` 构建时不输出） |
| `src/content/pictures/index.yaml` | 相册列表（默认读取 `public/photos/`） |
| `src/content/friends/index.md` | 友链与交换说明 |
| `src/content/about/index.md` | 关于页简介、头像和链接 |

## 提示块

同时支持 `:::note` 指令写法和 GitHub 风格的 `> [!TIP]`。

:::note
这是一条普通提示。
:::

:::important
三级以内的标题会自动生成目录，并在滚动时跟随高亮。
:::

:::warning
草稿文章只在 `pnpm dev` 本地开发时显示，`pnpm build` 时会自动跳过。
:::

:::caution
上线前记得把 `src/config.ts` 里的 `site` 改成实际域名，确保 RSS 和 Sitemap 链接正确。
:::

## 代码与公式

行内公式：$E = mc^2$，$\nabla \cdot \mathbf{E} = \frac{\rho}{\varepsilon_0}$。

$$
f(x, y, z) = \sum_{k=0}^{3} a_k \cdot \mathrm{noise}(s_k x, s_k y, s_k z)
$$

## GitHub 卡片与图片灯箱

::github{repo="withastro/astro"}

点击文章里的图片可以放大查看：

![地层示例图](/photos/sample-3.webp)

> 开始写自己的文章时，直接删掉 `src/content/posts/` 下的示例目录即可。
