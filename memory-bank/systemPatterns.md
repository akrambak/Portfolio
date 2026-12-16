# System Patterns

*   **System architecture:** Next.js App Router. Root `layout.tsx` sets up fonts, GTM, `ThemeProvider`, and the shared `Layout` (Navbar + animated `<main>` + Footer). Routes live under `src/app/*`; reusable UI under `src/components/*`; server/data helpers under `src/lib/*`.
*   **Key technical decisions:**
    *   `next-intl` with English at the root and French under `/fr` (`src/i18n/routing.ts`). Every page calls `enterLocale(locale)` first: it refuses anything that is not a language with a 404.
    *   Short texts in `messages/{en,fr}.json` (same keys, checked by `npm run lint`); long page texts in `src/content/`, both languages side by side.
    *   Theming through `next-themes` (`class` strategy, system default).
    *   Blog content as local MDX files read server-side (`mdxUtils.ts` marked `server-only`) and serialized with `next-mdx-remote`.
*   **Design patterns in use:**
    *   `mounted` guard pattern — locale/theme-aware client components return `null` until mounted to avoid hydration mismatches.
    *   `AnimatePresence` keyed by `pathname` for route-transition animations.
    *   Frontmatter-driven content (`gray-matter`) with typed `PostFrontmatter`.
*   **Component relationships:** `Layout` → `Navbar` (`LanguageSwitcher`, `ThemeToggle`, store check button), animated `main`, `Footer`. Pages compose `ServiceCards`, `HowItWorks`, `ReviewCard`, `FaqList`, `PostCard` and `WorkCard`. `StoreCheck` and `ContactRouter` → `POST /api/contact`.
