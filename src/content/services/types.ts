import type { Locale } from "@/i18n/config";

/**
 * The service pages, one file per service, both languages side by side.
 *
 * Kept out of messages/*.json for the reason content/privacy.ts is: this is long-form
 * prose with tables, reviewed as a page rather than as UI strings. The whole message
 * catalogue is also sent to every visitor's browser, and eight pages of service copy
 * have no business in that download.
 *
 * Writing rules: talk to a store owner, not to a developer. Short sentences, their
 * words, the answer first. Quote prices by name ([[upgrade]], see config/prices.ts),
 * type French with ordinary spaces (i18n/copy.ts makes them no-break), and put a link
 * as [label](href). Every date, version or legal rule needs a line in `sources`.
 */

export type ServiceBlock =
  | { kind: "p"; text: string }
  | { kind: "list"; items: string[] }
  | { kind: "steps"; items: Array<{ title: string; body: string }> }
  | { kind: "table"; head: string[]; rows: string[][] }
  /** A left-to-right chain of boxes. `person` marks the one where a human decides. */
  | { kind: "flow"; items: Array<{ label: string; note: string; person?: boolean }> };

export interface ServiceSection {
  /** Anchor, the same in both languages. */
  id: string;
  title: string;
  blocks: ServiceBlock[];
}

export interface ServiceContent {
  /** What the service is called in menus, breadcrumbs and structured data. */
  name: string;
  /** The situation in the client's own words. Card title, and the line above the h1. */
  problem: string;
  /** Two or three sentences for the cards. */
  summary: string;
  /**
   * What the home page card keeps of `summary` on a phone, word for word: the sentence
   * that says what the price buys, or two where one alone would leave something out. The
   * rest shows from 640 px wide. A part that is not in `summary` fails the build.
   */
  summaryOnPhone: string;
  /** Short price line, e.g. "From €350". */
  price: string;
  metaTitle: string;
  metaDescription: string;
  title: string;
  /** The direct answer: what it is, what it costs, what the visitor has to do. */
  lede: string;
  facts: Array<{ label: string; value: string }>;
  sections: ServiceSection[];
  faq: Array<{ q: string; a: string }>;
  sources: Array<{ label: string; href: string }>;
}

export interface Service {
  /** Last part of the address, /services/<slug>, the same in both languages. */
  slug: string;
  /** For structured data. Null when the price is only known after the check. */
  price: { min: number; max?: number } | null;
  /** The article that explains how it is built, if there is one. */
  article: string | null;
  /** Ids of the client reviews to show, see content/reviews.ts. */
  reviews: string[];
  /** Day the facts in `sources` were last checked, YYYY-MM-DD. Null without sources. */
  checkedOn: string | null;
  content: Record<Locale, ServiceContent>;
}
