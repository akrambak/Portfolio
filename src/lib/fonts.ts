import type { CSSProperties } from "react";
import { Space_Grotesk, IBM_Plex_Sans, IBM_Plex_Mono } from "next/font/google";

/*
 * The three faces, in one module so both <html> elements the site renders use the same
 * ones: the locale layout's and the last-resort 404's. The pass-through root layout
 * imports this module too, which is what brings their stylesheet to that 404 (see
 * src/app/layout.tsx). Which face takes what is written in components/ui/type.ts.
 */

/** Display: titles and the large figures. */
export const grotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-grotesk",
  display: "swap",
});

/**
 * The body face: text, and anything read as a sentence or pressed. Asked for as the variable
 * font (weights 100 to 700) rather than the three weights the site sets (400, 500, 600): the
 * answer points at the same six files, and the three-weight request is the one Google more
 * often answers with addresses without a file extension (fonts.gstatic.com/l/font?kit=…).
 * next/font 15.5 cannot read those; scripts/patch-next-font.mjs lets the build survive them,
 * for any of the three faces.
 */
export const plexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: "variable",
  variable: "--font-plex",
  display: "swap",
});

/** Data and the labels of the drawing: dates, tags, codes, numbering, eyebrows. */
export const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex-mono",
  display: "swap",
});

/**
 * Code in the articles: Plex Mono with real monospace fonts behind it, in place of
 * next/font's fallback face, which is Arial at 134.59%. The served Plex Mono files lack a
 * few signs used in code (▶ ▼ ← →); drawn from that Arial they came out 35% larger and two
 * cells wide, and the career-os diagram lost its columns. Menlo (macOS) and Cascadia
 * (Windows 11) have them at about Plex Mono's width, 0.6em; Consolas lacks ▶ and is
 * narrower, so it comes after them. Plex Mono's own face is read from next/font, so code
 * uses the labels' faces and files, both weights included.
 */
const CODE_FONT = [
  plexMono.style.fontFamily.split(",")[0].trim(),
  "ui-monospace",
  "SFMono-Regular",
  "Menlo",
  '"Cascadia Mono"',
  '"Cascadia Code"',
  "Consolas",
  "monospace",
].join(", ");

/**
 * The three as CSS variables, for the page's <html>. Not <body>: Tailwind declares its
 * default faces on the root (--default-font-family, --default-mono-font-family, as
 * var(--font-plex) and var(--font-plex-mono)), and a variable set lower down does not
 * resolve there. Article code does not depend on it: it takes --font-code from FONT_STYLE.
 */
export const FONT_VARIABLES = `${grotesk.variable} ${plexSans.variable} ${plexMono.variable}`;

/** The code stack as --font-code, for the same <html> elements, as an inline style. */
export const FONT_STYLE = { "--font-code": CODE_FONT } as CSSProperties;
