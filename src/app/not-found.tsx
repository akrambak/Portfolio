import Link from "next/link";
import { FONT_STYLE, FONT_VARIABLES } from "@/lib/fonts";

/**
 * Last-resort 404 for requests the i18n middleware never sees (paths with a file
 * extension, for instance). Everything else gets the localized [locale]/not-found.
 * Its stylesheet and the fonts' CSS arrive through the pass-through root layout
 * (src/app/layout.tsx); imported only here, they never reached the page. The import
 * above is for the fonts' class names and the code stack.
 */
export default function RootNotFound() {
  return (
    <html lang="en" className={FONT_VARIABLES} style={FONT_STYLE}>
      <body className="antialiased">
        <main className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center px-5 text-center">
          <p className="mb-6 font-display text-6xl font-semibold tracking-[-0.04em] text-accent sm:text-8xl">
            404
          </p>
          <Link href="/" className="text-base text-ink underline decoration-control underline-offset-4">
            bak-dev.com
          </Link>
        </main>
      </body>
    </html>
  );
}
