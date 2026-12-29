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
 * Two faces for text, one rule. The mono is for data and for the labels of the drawing:
 * dates, tags, codes, e-mail addresses and phone numbers, numbering, eyebrows, the names
 * of facts. The body face is for anything read as a sentence or pressed: buttons, links,
 * chips, filters, the language switch, questions, field labels and errors. The display
 * face takes titles and the large figures (the hero's figures, the rating).
 *
 * Sizes: nothing a visitor reads is under 12 px. At a form, everything needed to fill it
 * in (questions, labels, options, hints, errors, buttons) is 14 px or more; the drawing's
 * own marks there (FIG. labels, numbering, the progress count, status tags) stay at 12 px.
 * Main buttons are 16 px medium, small controls 14 px medium, text links regular.
 *
 * Exceptions: the logo and the footer's name mark, the cookie strip's sentence (12.8 px,
 * 13 px from 768 px wide: it keeps to two lines on a phone, since every line of the strip
 * hides a line of the form under it), the 404 numerals, and the lettering inside the
 * generated cover art of /work, which is a picture.
 */

/**
 * The mono labels of the drawing: eyebrows, figure labels, column heads, the names of
 * facts. Capitals at 12 px in the muted ink. At 10 to 11.5 px in the faintest grey they
 * were the hardest words on the page to read, though each says what follows it.
 */
export const EYEBROW = "font-mono text-xs uppercase tracking-[0.16em] text-ink-muted";

/** The title of a block in the drawing, where a section title would be too loud: the
 *  columns of /about, the booking box on /contact. Mono capitals at 14 px. */
export const BLOCK_TITLE = "font-mono text-sm uppercase tracking-[0.16em] text-ink-muted";

/** A line of dates and reading times: data, so in the faintest ink. */
export const META = "font-mono text-xs uppercase tracking-[0.14em] text-ink-faint";

/** A tag: an article's topic, a tool in a build. The same small plate everywhere. */
export const TAG = "border border-hairline bg-raised px-2 py-1 font-mono text-xs text-ink-muted";

/**
 * The h1 of every page but the homepage, and but the 404, whose large numeral leads and
 * whose title is a second line under it.
 */
export const TITLE_PAGE =
  "font-display text-[clamp(1.625rem,8.4vw,1.875rem)] font-medium leading-[1.12] tracking-[-0.035em] sm:text-[clamp(2.5rem,5vw,3rem)] sm:leading-[1.1]";

/** The h2 that opens a section: SectionHeader, the closing form's title, /services. */
export const TITLE_SECTION =
  "font-display text-[1.625rem] font-medium leading-[1.15] tracking-[-0.03em] sm:text-[2.25rem] sm:leading-[1.1]";
