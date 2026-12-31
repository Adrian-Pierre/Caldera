---
title: Caldera Sample Post
description: Basic configuration and Markdown syntax examples.
published: 2026-01-15
category: Guide
---

Edit `src/config.ts` to set your site name and URL. This post also shows the built-in Markdown features.

## Configuration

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

:::tip[A–Z Volcanic Letters]
Changing `title` to any English name (such as `Atlas` or `Meridian`) automatically updates the homepage 3D sculpture, inner-page logo, and default OG image. For non-English titles, set `brand.sculptureLetter` manually.
:::

## Content Layout

| Path | Purpose |
| --- | --- |
| `src/content/posts/<slug>/index.md` | Articles (`draft: true` hides from builds) |
| `src/content/pictures/index.yaml` | Gallery list (reads from `public/photos/`) |
| `src/content/friends/index.md` | Friends list and exchange note |
| `src/content/about/index.md` | Bio, avatar, and links |

## Callouts

Supports both `:::note` directives and GitHub-style alerts (`> [!TIP]`).

:::note
A standard note block.
:::

:::important
Headings up to `h3` populate the table of contents with active scroll highlighting.
:::

:::warning
Draft posts only appear during `pnpm dev` and are omitted from `pnpm build`.
:::

:::caution
Update `site` in `src/config.ts` before deploying so RSS and sitemap URLs match your domain.
:::

## Code & Math

Inline math: $E = mc^2$, $\nabla \cdot \mathbf{E} = \frac{\rho}{\varepsilon_0}$.

$$
f(x, y, z) = \sum_{k=0}^{3} a_k \cdot \mathrm{noise}(s_k x, s_k y, s_k z)
$$

## GitHub Card & Lightbox

::github{repo="withastro/astro"}

Click any image in a post to zoom:

![Sample strata image](/photos/sample-3.webp)

> Delete the sample posts under `src/content/posts/` whenever you are ready to write your own.
