/**
 * The sizes of titles, in one place so no page drifts from them.
 *
 * Three steps that never swap places (below about 310 px wide they meet at 26 px): the
 * homepage headline (Hero.tsx: up to 33 px on phones, 48 px from 640 px, 56 px from
 * 1280 px), the headline of every other page (up to 30 px on phones, 40 to 48 px from
 * 640 px), and the title of a section (26 px on phones, 36 px from 640 px). On the
 * narrowest phones the first two follow the width: the homepage headline so its longest
 * line stays on one line, and the page headline so it stays under it (27.7 against
 * 26.9 px at 320 px). From 960 to 1279 px both are 48 px. Section titles used to be
 * 41.6 px while the homepage headline was 33.6 px at 768 px wide, so a section title
 * outranked the promise of the page, and inner pages opened at 56 px, louder than the
 * homepage.
 */

/**
 * The h1 of every page but the homepage, and but the 404, whose large numeral leads and
 * whose title is a second line under it.
 */
export const TITLE_PAGE =
  "font-display text-[clamp(1.625rem,8.4vw,1.875rem)] font-medium leading-[1.12] tracking-[-0.035em] sm:text-[clamp(2.5rem,5vw,3rem)] sm:leading-[1.1]";

/** The h2 that opens a section: SectionHeader, the closing form's title, /services. */
export const TITLE_SECTION =
  "font-display text-[1.625rem] font-medium leading-[1.15] tracking-[-0.03em] sm:text-[2.25rem] sm:leading-[1.1]";
