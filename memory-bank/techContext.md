# Tech Context

*   **Technologies used:** Next.js 15 (App Router, Turbopack dev), React 19, TypeScript 5, Tailwind CSS v4 (+ `@tailwindcss/typography`), Framer Motion, `next-themes`, `next-mdx-remote` + `gray-matter`, Prism (`prismjs`/`prism-themes`), `react-icons`, Geist fonts. Google Tag Manager for analytics.
*   **Development setup:** `npm install`, then `npm run dev` (port 3210). `npm run build` for production; `npm run start` serves on **port 3100**. `npm run deploy` builds as the `bak-dev` user and restarts PM2 — the only supported way to ship. The PM2 process is defined by `ecosystem.config.js` (apply with `npm run pm2:setup`). `npm run lint` runs `eslint-config-next`.
*   **Technical constraints:**
    *   Pages are rendered per language on the server; translation keys must exist in both `en.json` and `fr.json`.
    *   `mdxUtils.ts` is `server-only` — do not import it into client components.
    *   Both forms send their email through SMTP (`src/lib/mail.ts`); the variables are listed in `.env.production.example`.
    *   `.vscode/sftp.json` (SFTP deploy config) is gitignored — keep credentials out of the repo.
*   **Dependencies:** See `package.json`. No test framework or database is configured; content is static + local MDX.
