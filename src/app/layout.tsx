import type { ReactNode } from "react";
import "@/lib/fonts";
import "./globals.css";

/**
 * The real root layout is [locale]/layout.tsx — it owns <html lang>, which has to
 * know the locale. This pass-through only exists so src/app/not-found.tsx has a
 * layout to sit in.
 *
 * It imports the stylesheet and the fonts too, for that 404's sake: it renders under
 * this layout alone, and imported only in not-found.tsx they were named in the page's
 * data but never applied, so the page showed in the browser's default serif. The same
 * files as [locale]/layout.tsx's, so every other page still loads them once.
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return children;
}
