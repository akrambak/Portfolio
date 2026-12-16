/**
 * Every price the site shows, in euros. This is the only place they are written.
 *
 * Copy quotes them by name: `[[upgrade]]` in messages/*.json or in a content file
 * becomes "€350" in English and "350 €" in French (src/i18n/copy.ts). So raising a
 * price is one edit here, and the cards, page titles, FAQ answers and structured data
 * cannot disagree with each other.
 *
 * The /r report pages do not use this file: their price travels with each lead, from
 * Career-OS.
 */
export const PRICES = {
  /** A PrestaShop upgrade starts here. Also the smallest job. */
  upgrade: 350,
  /** A custom module starts here. */
  modules: 450,
  /** The catalogue check is a range: it depends on the number of products. */
  gpsrMin: 1500,
  gpsrMax: 2500,
} as const;

export type PriceName = keyof typeof PRICES;
