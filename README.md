<div align="center">

# Caldera

A static blog built with [Astro](https://astro.build).

[![Astro](https://img.shields.io/badge/Astro-5-1d1e21?style=flat-square&logo=astro&logoColor=white)](https://astro.build/)
[![Three.js](https://img.shields.io/badge/Three.js-WebGL2-1d1e21?style=flat-square&logo=threedotjs&logoColor=white)](https://threejs.org/)
[![License](https://img.shields.io/badge/License-MIT-1d1e21?style=flat-square)](LICENSE)

**English** · [简体中文](README.zh-CN.md)

<br />

[![Caldera demo](docs/demo.jpg)](https://anpierr.com/)

Live demo: [anpierr.com](https://anpierr.com/)

</div>

## What's Included

- **A–Z 3D letters**: Procedural basalt geometry & GLSL lava shader for `A`–`Z`, split per letter and rendered on demand.
- **Pages**: Articles (with category filter), draggable photo gallery, friends, about, 404, RSS (`/rss.xml`), and sitemap.
- **Writing**: Markdown with KaTeX math, Expressive Code blocks, Callouts / GitHub Alerts, `::github{repo="owner/repo"}` cards, sticky TOC, and PhotoSwipe lightbox.
- **UI**: Light/dark mode, Chinese/English UI toggle, and View Transitions.
- **Static output**: No backend or database. Deploy `dist/` to Cloudflare Pages, Vercel, Netlify, GitHub Pages, or any static host.

## Quick Start

Requires Node.js 22+ and pnpm.

```sh
pnpm install
pnpm dev
```

Build and preview:

```sh
pnpm build
pnpm preview
```

## Configuration

Edit [`src/config.ts`](src/config.ts):

```ts
export const siteConfig = {
  site: "https://example.com",
  title: "Caldera", // picks "C" automatically
  description: "Caldera Blog",
  lang: "en", // "en" | "zh-CN"
  brand: {
    logo: "", // defaults to /basalt/{a-z}.webp
    sculptureLetter: "auto", // "auto" or "A"–"Z"
    replaceInitialWithLogo: true,
    sculptureLabel: "",
  },
};
```

For non-English titles, set `brand.sculptureLetter` manually (defaults to `"A"`).

## Content

- `src/content/posts/<slug>/index.md` — articles (`draft: true` hides from production builds)
- `src/content/pictures/index.yaml` — gallery photos (reads from `public/photos/` or full URLs)
- `src/content/friends/index.md` — friends list
- `src/content/about/index.md` — bio, links, and `avatar.png`

## Scripts

```sh
pnpm dev         # dev server
pnpm build       # build static site to dist/
pnpm preview     # preview dist/
pnpm check       # astro check
pnpm type-check  # tsc --noEmit --isolatedDeclarations
pnpm lint        # biome check --write
pnpm test        # node --test
```

## License

- Code: [MIT](LICENSE)
- `B–Z` letter outlines use Inter Bold proportions under SIL OFL ([`src/scripts/basalt/INTER-OFL.txt`](src/scripts/basalt/INTER-OFL.txt)).
