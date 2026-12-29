import React from "react";
import { useTranslations } from "next-intl";
import Navbar from "./Navbar";
import { GridBackdrop } from "./GridBackdrop";
import Footer from "./Footer";

/**
 * Page shell. Transparent on purpose — the paper comes from <html> and the
 * drafting grid from GridBackdrop's own fixed layer beneath the content, so
 * nothing here may set a background over them.
 *
 * Free of motion itself: route transitions live in app/template.tsx, the only
 * wrapper the App Router re-mounts on navigation.
 */
export default function Layout({ children }: { children: React.ReactNode }) {
  const t = useTranslations("navigation");

  return (
    <div className="flex min-h-screen flex-col text-ink">
      <GridBackdrop />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:bg-accent-fill focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-accent-on focus-visible:inset-ring-2 focus-visible:inset-ring-accent-on"
      >
        {t("skip")}
      </a>
      <Navbar />
      <main id="main" className="flex-grow">
        {children}
      </main>
      <Footer />
    </div>
  );
}
