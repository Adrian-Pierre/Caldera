# Caldera

**English** | [简体中文](README.zh-CN.md)

A static blog built with [Astro](https://astro.build).

## What's Included

- **A–Z 3D letters**: Three.js basalt models for every letter `A`–`Z`, loaded on demand. Changing `title` in `src/config.ts` switches the homepage sculpture, inner-page logo, and default OG image automatically.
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
