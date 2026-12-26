# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Marketing site for **Breezer**, the snus tracking / quitting app (`react_Breezer` is the
app itself). Astro 6, static output, deployed to Vercel at **breezer.now**. Bilingual
EN/DE. The site's job is SEO acquisition — most of the structure exists to serve that.

## Commands

```bash
npm run dev       # astro dev
npm run build     # astro build + prune orphaned assets (see below)
npm run preview   # preview the built site
npm run check     # astro check — type + content-schema validation
```

There is no test suite and no linter. `npm run check` is the gate.

## The four things that will bite you

### 1. Routes are paired in one map, not derived from filenames

`src/i18n/routes.ts` is the single source of truth for EN↔DE pairing. Every hreflang tag,
language-switcher link, nav entry, and sitemap alternate derives from `routePairs`.
**Adding a page means adding it there** — otherwise it has no translation link and never
reaches the sitemap. EN lives at the root, DE under `/de/`; `prefixDefaultLocale: false`
in `astro.config.mjs` is what keeps `/` un-prefixed, matching already-indexed URLs.

### 2. Content frontmatter is schema-enforced, and the caps are deliberate

`src/content.config.ts` types both collections with Zod. `title` is hard-capped at 60
chars, `description` at 175, `summary` at 200. **These are enforcement points, not
suggestions** — the comment in that file explains the reasoning (a build that fails is
the only review step that never gets skipped). Don't relax a cap to make content fit;
rewrite the content.

`faq` renders as both the visible FAQ section and the FAQPage structured data from the
same array, because Google requires FAQ schema content to be visible. Keep it one source.

Collection IDs are generated from `lang/slug`, not the filename — `en/zyn-tracker.md` and
`de/zyn-tracker.md` would otherwise collide.

### 3. The build prunes assets, and that step is load-bearing

`npm run build` runs `scripts/prune-orphan-assets.mjs` after `astro build`. Declaring an
image via `image()` in a schema makes Astro emit the full-resolution original alongside
the optimised variants — ~9.6 MB of files nothing links to. The script deletes only
hashed files whose basename appears in no built output, so it cannot remove something in
use. Don't bypass it by calling `astro build` directly.

### 4. Analytics is cookieless on purpose

`src/scripts/analytics.js` runs PostHog in `cookieless_mode: 'always'` and therefore sits
**outside** the cookie banner — nothing is written to the visitor's device, so ePrivacy
Art. 5(3) / § 165 TKG 2021 isn't engaged and no consent is required. The banner in
`main.js` gates Google Analytics only. Same PostHog project and EU host as the app
(`react_Breezer/lib/posthogClient.js`).

The dynamic import is deliberate: `PUBLIC_POSTHOG_KEY` being unset makes the whole block
statically dead so PostHog is never shipped. Keep it dynamic.

## Layout

| Path | Purpose |
|---|---|
| `src/pages/` | Routes. `[guide].astro` + `de/[guide].astro` render the guides collection |
| `src/content/guides/{en,de}/` | Evergreen SEO landing pages |
| `src/content/blog/{en,de}/` | Blog posts. `_template.md` is excluded from the collection |
| `src/i18n/routes.ts` | **Route pairing — start here for any new page** |
| `src/i18n/{ui,faq,blog,schema}.ts` | UI strings, shared FAQ copy, structured data |
| `src/layouts/{Base,Article}.astro` | Page shells |
| `src/components/Seo.astro` | Meta, OG, hreflang, JSON-LD |
| `src/data/communityStats.ts` | The only build-time data fetch on the site — see below |
| `scripts/prune-orphan-assets.mjs` | Post-build asset cleanup |
| `docs/seo-findings.md` | SEO audit log — decisions get recorded here |

### The one number on this site that is not hardcoded

`src/data/communityStats.ts` fetches one public Appwrite row at **build time** and
`src/components/home/CommunityStats.astro` renders it under the hero. The row is written
once a week by `functions/community-stats` in the app repo, and it carries a per-day rate
next to days, pouches and money, so `src/scripts/community-stats.js` can count those
three forward in the browser from `computedAt`. That is the whole reason a weekly job is
enough.

Three rules hold it together. **No key**: the row is world readable and holds nothing but
totals, because an Appwrite key's scopes are project wide and one in the Vercel build
environment would read the user table too. **No fallback**: if the row cannot be read the
band renders nothing, since a hardcoded number is exactly what this replaces. **No client
fetch**: the numbers are in the HTML, so nothing arrives late and shifts the layout.

Changing a number here means changing the function in the app repo, not this file.

## Where things are written down

- **Decisions** go in `docs/decisions.md` — dated, append-only, with the rejected option
  and why. Never rewritten.
- **SEO findings and experiments** stay in `docs/seo-findings.md`.
- **Status** (what is deployed, what is dirty) is derived from git, Vercel and PostHog —
  never written into a doc, because that is what goes stale.

## Conventions

- Tailwind 3 + `src/styles/style.css`.
- `Base.astro` injects two `is:inline` pre-paint scripts, `langInit` and `themeInit`.
  They must stay inline and in `<head>` — they exist to set language and theme before
  first paint, and moving or bundling them reintroduces a flash of the wrong theme.
  `themeInit` deliberately *removes* the `theme` localStorage key when it matches the
  system preference, so "follow the browser" stays the state you fall back to.
- Markdown tables are auto-wrapped in a scrollable, keyboard-focusable container by the
  `rehypeTableScroll` plugin in `astro.config.mjs`.
- Shiki emits CSS variables for both themes rather than one baked-in palette
  (`defaultColor: false`) — code blocks would otherwise be near-white on the light page.
- `trailingSlash: 'never'`, `build.format: 'file'`. Keep links consistent with that.
- Commit messages here are prose sentences describing intent, not Conventional Commits.

## Store images and Apple's watch frame

**Every picture of the app is a photograph of the app itself** (since 1.6.0, December 2026).
Before that the screens were rebuilt here in HTML and drifted from the app with every release.
Three steps, each only when something changed:

1. `npm run store:app -- --device phone|ipad [--lang a,b] [--screen x,y]`
   (`scripts/capture-app.mjs`): the app's dev route `/store-shots` shows one screen after another
   in the iOS simulator, with the made-up people of `src/data/storeWorld.ts`, and `simctl`
   photographs them into `react_Breezer/aso/shots/app` (ignored by git). Needs Metro and a
   simulator that is not signed in. **Write nothing into `react_Breezer` meanwhile**, Metro would
   reload the app. A tablet's screen is drawn on its side and turned back, nothing can turn a
   simulator from outside.
2. `npm run store -- --page default|track|quit --device iphone|ipad|phone|tablet`
   (`scripts/capture-store.mjs`, needs `npm run dev`): the store images from
   `src/pages/dev/store/...` (dev server only, never built for breezer.now), into
   `react_Breezer/aso/shots`. Change nothing under `src/` meanwhile. It lists headlines that
   break onto three lines; they come from `react_Breezer/aso/screens-copy` (`npm run sync:store-copy`).
3. `npm run site:shots` (`scripts/site-shots.mjs`): the same captures with a status bar for
   this site, `src/assets/images/screens/app/<en|de|sv>`, used by the carousel
   (`src/data/siteSlides.ts`), the articles and guides, and the three live phones.

**The live phones on the homepage** (`LivePress`, `LiveStats`, `LiveQuit`) are such a picture with
only what moves laid over it: the PRESS band, count and clock, the period switch, the quit clock and
the notifications. Positions are in the app's points (402 wide), so a changed layout in the app
means a new capture and a look at those offsets. The widgets there are `AndroidWidget`, the store's.

Never on a picture for the stores: a can, a brand, a price or a shop. Never anywhere: a real user, or
anything of Klaus's own phone (a lock screen here once showed the app's revenue).

**The Apple Watch on the App Store widgets image is Apple's own frame** (Apple Design
Resources, Apple Watch Series 11, 46 mm Jet Black with the black sport band), read from
`.local/apple-watch-bezel.png` by `src/components/store/appleWatchBezel.ts`. Its licence allows
it in pictures of an app that runs only on Apple systems and forbids passing it on or changing
it. So: `.local/` is ignored and must never be committed, the frame is never placed in
`public/` or anything that ships to breezer.now, and it is shown upright and whole, only scaled
(no 3D tilt, no crop). The screen lies underneath, in its cutout. Without the file the CSS
watch (`Watch3D`) stands in. Never on Google Play images: the licence excludes other systems.

The round Wear OS watch on Google Play images and on the homepage is ours (`WearWatch`): a
raytraced render, `src/assets/store/wear-watch.png`, made by `node scripts/render-wear-watch.mjs`
(a fragment shader in Chrome, no 3D library), its screen left open and the app's screen laid
underneath like Apple's frame. Upright, like the Apple Watch (Klaus, 14 December 2026: the turned
watch looked odd). It imitates no particular brand, so it may be shown anywhere. The hole's
position is written in both the script and `WearWatch.astro`; change one, change the other.
`Watch3D` is left only as the Apple Watch fallback for a machine without Apple's frame.
