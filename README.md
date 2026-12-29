# Akram Bakhouche — Portfolio

Site of a freelance PrestaShop developer, built with the Next.js App Router. It features a bilingual (EN/FR) interface, light/dark theming, an MDX-powered blog, and two forms: a free store check and a contact form.

**Who it talks to:** people who run an online store. Each service page starts from a problem they have, says what is done about it and what it costs, and leads to the free store check.

## Tech Stack

| Area | Choice |
| --- | --- |
| Framework | [Next.js 15](https://nextjs.org) (App Router, Turbopack dev server) |
| Language | TypeScript 5, React 19 |
| Styling | Tailwind CSS v4, CSS-first `@theme` tokens in `globals.css` + `@tailwindcss/typography` |
| Animation | [Framer Motion](https://www.framer.com/motion/), centralised in `src/lib/motion.ts` |
| Art direction | "Blueprint" — light and dark palettes from one token set, drafting grid, schematic chrome |
| Content | MDX via `next-mdx-remote` + `gray-matter` |
| Syntax highlighting | Prism (`prismjs`, `prism-themes`) |
| Icons | `react-icons` |
| Fonts | Space Grotesk (display) / IBM Plex Sans (body) / IBM Plex Mono (annotation) via `next/font/google` |
| Analytics | Google Tag Manager |

## Getting Started

**Prerequisites:** Node.js 18.18+ (20 LTS recommended) and npm.

```bash
npm install
npm run dev
```

Open [http://localhost:3210](http://localhost:3210).

> Ports 3000 and 3100 are already taken on the production VPS — 3000 by an unrelated
> service, 3100 by this site's own PM2 process. Dev and preview therefore default to
> 3210/3211. Every script honours `PORT` if you need something else.

### Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Dev server on port 3210 (webpack) |
| `npm run dev:turbo` | Same, with Turbopack — currently broken by a `next/font/google` bug in 15.3.1 |
| `npm run build` | Production build |
| `npm run start` | Serve the production build on **port 3100** (honours `PORT`) |
| `npm run start:3100` | Explicit port-3100 alias, kept for existing tooling |
| `npm run preview` | Build, then serve on 3211 — a safe local check that never collides with the live site |
| `npm run lint` | Run ESLint (`eslint-config-next`) |
| `postinstall`, `prebuild` | Run by themselves after a bare `npm install` / `npm ci` and before `npm run build`: `scripts/patch-next-font.mjs` lets `next build` survive Google font addresses without a file extension, which next/font 15.5 cannot read. Remove all three once Next is on a release with vercel/next.js#100158 (16.5) |
| `npm run package` | Assemble `dist/` + `release.tar.gz` from a completed build |
| `npm run deploy:local` | Build, package and deploy to the VPS from this machine, bypassing CI |
| `npm run pm2:status` / `pm2:logs` | Inspect the live process |

## Project Structure

```
src/
├── app/                     # App Router routes
│   ├── layout.tsx           # Root layout: fonts, metadata, GTM, ThemeProvider, <Layout>
│   ├── template.tsx         # Route transition (re-mounts on navigation)
│   ├── page.tsx             # Home (hero with the store check, use cases, steps, reviews, the check again, articles)
│   ├── services/            # Overview + one page per service, from content/services
│   ├── work/                # Client reviews, the builds that have an article, then the store check
│   ├── about/               # About, then the store check
│   ├── blog/                # Blog index + [slug] post pages
│   ├── contact/             # Contact page
│   ├── not-found.tsx        # 404
│   ├── opengraph-image.tsx  # Generated OG image
│   ├── sitemap.ts robots.ts # SEO surface
│   └── api/contact/route.ts # POST endpoint for both forms
├── components/
│   ├── check/               # StoreCheck (the two-field form) and the section around it
│   ├── services/ reviews/   # Cards, steps, FAQ, client reviews
│   ├── motion/              # Reveal, AccentUnderline, Magnetic, ScrollProgress
│   └── ui/                  # CTALink, PageHeader, SectionHeader
├── config/site.ts           # Email, phone, socials, Calendly, availability (see below)
├── config/prices.ts         # Every price the site shows
├── content/services/        # The service pages, both languages side by side
├── content/reviews.ts       # Client reviews from Malt, word for word
├── content/work.ts          # The builds on /work
├── i18n/                    # next-intl locale config + request handler
└── lib/
    ├── mdxUtils.ts          # Server-only MDX reading + reading-time
    └── motion.ts            # Durations, easings, distances, variant factories
content/blog/                # Blog posts (*.mdx)
messages/                    # en.json / fr.json
memory-bank/                 # Project context docs (see below)
```

## Site configuration

Every outward-facing detail — email, GitHub, LinkedIn, Calendly, location, availability — lives in **`src/config/site.ts`**. Anything left `null` is treated as "not configured yet" and the UI that would show it is **not rendered at all**, so a placeholder can never ship. Fill the file in and the social row, direct-contact block and booking CTA appear on their own.

**Prices** live in `src/config/prices.ts` and nowhere else. Texts quote them by name: `[[upgrade]]` becomes "€350" in English and "350 €" in French (`src/i18n/copy.ts`), in `messages/*.json` and in `src/content/services/` alike. The `/r` report pages are the exception: their price comes with each lead, from Career-OS.

**Facts with a date.** Version support and legal rules on the service pages go out of date. Each page lists its `sources` and the day they were last checked (`checkedOn`): when you update one, check them all and move the date.

## Internationalization

Server-side via **next-intl**: English at the root, French under `/fr`. The `locale` cookie (or the browser's language on a first visit) decides where `/` leads.

Every page under `src/app/[locale]` starts with `enterLocale(locale)` from `src/i18n/server.ts`, not with next-intl's `setRequestLocale`. An address with a dot in it, such as `/wp-login.php`, skips the middleware and arrives as a "locale": `enterLocale` answers 404, where the page used to fail with a 500.

- Translation strings: `messages/{en,fr}.json`
- Server components: `getTranslations()` from `next-intl/server`
- Client components: `useTranslations()` from `next-intl`
- UI: `LanguageSwitcher` opens the same page in the other language

### Adding a translation

Add the same key to **both** `messages/en.json` and `messages/fr.json`, then read it with `t('your.new.key')`. The two files must stay at exact key parity.

## Design system & motion — "Blueprint"

The site is drawn as a technical document: warm paper, a drafting grid, hairline rules with tick ends and mono annotations. Corners are 2px, elevation comes from rules and inset paper, and there are no shadows or gradients.

Each colour has one job. Blueprint navy (`--accent`) marks links, and the filled button pairs `--accent-fill` with `--accent-on`. The redline (`--accent-2`) is the pen: annotation marks such as the drawn underline, figure labels, step numbers, the current-page bar, callout rules and review stars. It is never an error, a focus ring or a hover. Three colours mean one thing each: `--control` edges fields, chips, route tiles and outline buttons (3:1 or more against their ground), `--danger` is for errors and report severity, and `--ok` is for good news. The keyboard ring is the ink (`--focus`). Text links are underlined in the control colour, e-mail and phone included, and so are links in article and legal text; a link inside an error sentence keeps the error colour. `--emphasis` (navy by day, the ink by night) marks emphasis that cannot be pressed, where the pale night accent would look like a link: so far the headline's accent phrase, the line and boxes of the steps, the ticks beside the closing promises and the footer mark. The hairline stays for rules and card edges.

Design tokens are declared CSS-first in `src/app/globals.css` using Tailwind v4's `@theme`, with semantic names (`canvas`, `surface`, `raised`, `band`, `hairline`, `hairline-strong`, `ink`, `ink-muted`, `ink-faint`, `accent`, `accent-fill`, `accent-on`, `accent-2`, `emphasis`, `control`, `danger`, `ok`, `focus`). Title sizes (homepage headline, page headline, section title) and the type rule (which face and size each kind of text takes) live in `src/components/ui/type.ts`. There is **no `tailwind.config.ts`** — Tailwind v4 ignores a JS config unless `@config` is declared, which is why an earlier accent colour and every `prose` style silently emitted no CSS.

> Raw CSS must reference `--font-grotesk` / `--font-plex` / `--font-plex-mono` (and `--font-code` for article code) and the easing variables directly. `@theme inline` inlines its values into utilities, and Tailwind writes a theme variable to `:root` only when something uses it (a `var()` in the stylesheet, or its name in a scanned file such as this README), so raw rules name these variables rather than depend on that. The next/font classes sit on `<html>`, so their variables resolve everywhere, the root included.

The drafting grid is its own fixed layer beneath the content (`GridBackdrop`: 8px minor and 64px major lines, the 64px ones only on phones, where the fine lines crossed every line of text), so nothing in the tree may paint an opaque background over it.

**Schematic primitives** in `src/components/schematic/` supply the drawn chrome: `Rule`, `CornerBrackets`, `FigureLabel` and `SchematicPlate`. `PlateHover` reveals a local grid under the cursor by writing `--mx`/`--my` inside a rAF, so nothing re-renders on mousemove.

**Generated imagery, no photography.** `src/lib/plate.ts` derives a plan-view from a hash of each work item's slug (FNV-1a seeding mulberry32) — deterministic on purpose, since `Math.random()` would produce different geometry on server and client and surface as a hydration mismatch.

All motion constants live in `src/lib/motion.ts`. Every animated component gates on `useReducedMotion()`, backed by a global `prefers-reduced-motion` rule in `globals.css`.

> Motion is driven by Framer Motion, which runs on `requestAnimationFrame`. Blocks that enter on scroll (`Reveal`, `RevealGroup`) are sent visible: the server renders them finished, and once the script runs, a block that is wholly below the screen one frame after it mounts is hidden (it is out of sight, so nobody sees it go), then enters as it is scrolled to. A visitor whose script is slow, blocked or broken still gets the whole page. Keep it so: never render content at `opacity: 0` on the server.

## Routing

Old addresses issue permanent redirects, in both languages (see `next.config.ts`): `/portfolio` and `/themes` go to `/work`, `/modules` to `/services/prestashop-modules`, and `/hire-me`, `/freelance` and `/work-with-me` to `/services`.

## Theming

Two palettes share one set of token names: pencil on drafting paper, and the cyanotype (the `.dark` block in `globals.css`). `next-themes` sets the class on `<html>`, follows the visitor's system setting by default, and the header has a toggle. Components style with semantic tokens (`bg-surface`, `text-ink`) and use no `dark:` variant, so the dark theme is a token swap rather than a sweep. In the dark theme the filled button is the lightest block on the page, a pale fill with a dark label.

## Blog (MDX)

Posts live in `content/blog/*.mdx` and are read server-side by `src/lib/mdxUtils.ts` (`server-only`).

Frontmatter shape:

```yaml
---
title: "Post title"
date: 2025-05-01
excerpt: "Short summary"
category: "Optional"
tags: ["optional", "tags"]
---
```

- `getSortedPostsData()` — index, newest first
- `getPostData(slug)` — single post, serialized with `next-mdx-remote`

Add a post by dropping a new `.mdx` file into `content/blog/`.

## Contact Form

Two forms post to `POST /api/contact`, which validates the submission, then delivers it by SMTP through `src/lib/mail.ts`:

- `ContactRouter` on `/contact` asks for `name`, `email` and `message`, plus a few questions that depend on the subject (`src/lib/enquiry.ts`).
- `StoreCheck` on the home, service, reviews and about pages asks for a store address and an email, and arrives as "Store check — <domain>". The address is only written into the email: the server never visits it.

In production that means the **VPS's own Postfix** on `127.0.0.1:25`: since the site's MX is the same machine, a submission is one loopback hop and a local delivery. `From` is a domain-owned `noreply@` address (an envelope sender the domain does not own fails SPF/DMARC); the visitor goes in `Reply-To`. Every transport setting is env-driven — see `.env.production.example` — so switching to an authenticated relay is configuration, not code.

**A 200 means the MTA accepted the message.** Failures return a stable `code` (`invalid`, `rate_limited`, `unavailable`, `send_failed`) that the form translates; the underlying error stays in the server log. Submissions are rate-limited per IP. A filled hidden trap field (`leave_empty`, formerly `company`) no longer drops a message silently: up to five in any 24 hours arrive with "[Possible spam]" in the subject, kept out of the ad conversions and outside the per-IP limit (the count is kept in process memory, so a deploy or restart resets it). Past that cap, or when the payload would fail validation anyway, the message is dropped with a 200 and its e-mail written to the server log. Every filled trap logs `honeypot tripped`.

Locally the route will try `127.0.0.1:25` and fail unless you point `SMTP_HOST` / `SMTP_PORT` in `.env.local` at a mail catcher. Delivery on the VPS is verified with `node scripts/check-mail.mjs --send` — see [`docs/DEPLOYMENT.md`](./docs/DEPLOYMENT.md).

## Analytics & consent

Tags live in **Google Tag Manager** (`NEXT_PUBLIC_GTM_ID`, default `GTM-MD68KMQC`), loaded in `src/app/[locale]/layout.tsx`. The code only emits events; GA4, Google Ads, Meta Pixel and Microsoft Clarity are configured in the GTM UI.

- **Consent** — `src/lib/consent.ts` sets Google Consent Mode v2 to *denied* inline, before GTM loads, and `ConsentBanner` records the visitor's choice (analytics / marketing) in a first-party `consent` cookie. In GTM, gate GA4 and Clarity on `analytics_storage`, and Meta and Ads on `ad_storage`.
- **Events** — `src/lib/analytics/events.ts` is the typed contract for the dataLayer: `page_view`, `cta_click`, `email_click`, `phone_click`, `book_call_click`, `form_start`, `form_route_select`, `form_error` and `generate_lead` (with a value, `event_id` and a hashed email for Enhanced Conversions). A store check is a `generate_lead` with `lead_route: "check"`, and `form_location` says which copy of the form it came from. To track a CTA, give `CTALink` a `trackId`.
- **Server-side leads** — after an enquiry is delivered, `/api/contact` reports a `Lead` to the Meta Conversions API (`src/lib/metaCapi.ts`), only with marketing consent. Meta deduplicates it against the Pixel by `event_id`. The call is off until `META_PIXEL_ID` and `META_CAPI_TOKEN` are set in `.env.production`.
- **CSP** — every tag origin is listed in `next.config.ts`. A tag added in GTM without its origin there is blocked.

## SEO

English lives at `/…` and French at `/fr/…` (next-intl, `localePrefix: "as-needed"`, `src/i18n/routing.ts`). `pageMetadata()` in `src/lib/seo/metadata.ts` gives every page a canonical URL, hreflang alternates and full Open Graph tags. JSON-LD structured data comes from `src/lib/seo/schema.ts`. Blog posts are English-only, so their `/fr` versions point their canonical at the English URL. There is also `/rss.xml`, a sitemap listing both locales, and a generated share image per post.

## Deployment

Deployed to a self-managed VPS (Apache under Virtualmin, PM2) by GitHub Actions on every push to `main`. **See [`docs/DEPLOYMENT.md`](./docs/DEPLOYMENT.md)** for the pipeline, first-time VPS setup, the Virtualmin proxy configuration and the rollback runbook.

The live site runs on this VPS under **PM2** as the `bak-dev` user, with Apache
reverse-proxying `bak-dev.com` to `127.0.0.1:3100` (`/etc/apache2/sites-available/bak-dev.com.conf`).

Deploys run from **GitHub Actions on every push to `main`** — see
**[`docs/DEPLOYMENT.md`](./docs/DEPLOYMENT.md)** for the pipeline, VPS layout, the Virtualmin
proxy configuration and the rollback runbook. In short: CI builds an
`output: "standalone"` bundle, ships it over SSH into `releases/<sha>`, flips a `current`
symlink, reloads PM2 and health-checks the result, rolling back automatically if the check
fails. `npm run deploy:local` does the same from your machine, reusing the identical
activation script.

The process is defined by **`ecosystem.config.js`** in this repo, so the app definition is
version-controlled rather than living only in PM2's dump file. The `pm2-bak-dev` systemd unit
restores the saved list on boot. `pm2-logrotate` is installed (10MB per file, 7 retained,
compressed, daily) so logs cannot grow unbounded.

A static export is not possible: `src/i18n/request.ts` calls `cookies()`, so `/`, `/work`,
`/about`, `/contact` and `/blog` all render per request and need a Node process.

Three failure modes worth knowing — all have bitten this project:

- **Never build as root.** `npm ci` or `next build` as root leaves root-owned files in
  `.next/` and `node_modules/`. The server runs as `bak-dev`, so it can read them but
  cannot write `.next/cache`, which silently breaks the ISR and image-optimisation
  caches. *The pipeline avoids this structurally* — CI builds on the runner and ships a
  finished bundle over SSH as `bak-dev`, so nothing is ever built on the server.
- **Never `rm -rf .next` while the server is running,** and never hand-run `next start`
  in production. PM2 already owns :3100, so a manual start just reports `EADDRINUSE`.
  Deleting `.next` under a live process is worse: it keeps serving HTML that references
  chunk hashes that no longer exist on disk, and every asset then 400s as `text/html` —
  which the browser rejects under `X-Content-Type-Options: nosniff`. *The release model
  makes this impossible too* — each release is an immutable directory and the cutover is
  a single symlink flip, so a running process never has its files mutated underneath it.
- **A green deploy can still be a broken site.** `/blog` reads `content/blog` from disk at
  request time; a bundle missing it returns **200** with an empty list. The health check
  therefore asserts that `/blog` actually links posts, not merely that it responds.

Use `npm run preview` (port 3211) to check a build locally without touching the live site.

## memory-bank/

`memory-bank/` holds structured project context (brief, product, system patterns, tech, active context, progress) consumed by AI coding tools. Keep it current when project scope or status changes.

## License

See [`LICENSE`](./LICENSE).
