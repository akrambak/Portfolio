/**
 * The enquiry vocabulary — shared by the form, the API route and the mailer.
 *
 * Deliberately NOT `server-only`: the client renders these options and the route
 * validates against them, so the moment the two files hold their own copies the
 * allow-list drifts and a legitimate answer starts failing validation. One list,
 * three consumers.
 *
 * Every slug is `[A-Za-z0-9]` by construction. That is not cosmetic: these values
 * reach a mail subject and an SMTP header, and a slug that cannot contain CR/LF
 * cannot inject one. It also lets a slug double as an i18n path segment
 * (`contactFields.budget.options.from5to15k`), which is why they are camelCase
 * rather than hyphenated — the same nested-object convention as `workPage.filters.*`.
 */

/** The four subjects a visitor picks from on /contact. */
export const TILES = ["project", "question", "hiring", "hello"] as const;
export type TileRoute = (typeof TILES)[number];

/**
 * Every subject an enquiry can be filed under. `check` is the free store check: it has
 * its own two-field form (src/components/check/StoreCheck.tsx), wherever a page renders
 * it, on its own or inside CheckSection, so it is a route for the server and the inbox
 * but never a tile on /contact.
 */
export const ROUTES = [...TILES, "check"] as const;
export type EnquiryRoute = (typeof ROUTES)[number];

/** What the page opens on, so it is never in an unselected dead state. */
export const DEFAULT_ROUTE: TileRoute = "project";

/**
 * Where an unrecognised route lands on the server.
 *
 * Not a 400. A browser holding a bundle from before this change posts no route at
 * all, and this file is the one that silently discarded every enquiry until 575a390
 * — it does not get a second way to lose one. An enquiry filed under the wrong
 * heading is recoverable; an enquiry that 400s is gone.
 */
export const FALLBACK_ROUTE: EnquiryRoute = "hello";

export const OPTIONS = {
  projectType: ["ecommerce", "legacy", "aiAgents", "webApp", "mobile", "unsure"],
  budget: ["under1k", "from1to5k", "from5to15k", "over15k", "undecided"],
  timeline: ["asap", "month", "quarter", "exploring"],
  engagement: ["fulltime", "contract", "fractional", "advisory"],
  heardVia: ["github", "linkedin", "search", "referral", "event", "other"],
} as const;

export type ChoiceField = keyof typeof OPTIONS;

/** The only multi-select. A single pill cannot occupy two chips — see ChoiceGroup. */
export const MULTI_FIELDS: readonly ChoiceField[] = ["projectType"];

export function isMulti(field: ChoiceField): boolean {
  return MULTI_FIELDS.includes(field);
}

/** Bounds the array the route will accept, so a crafted payload cannot pad the mail body. */
export const MAX_PROJECT_TYPES = OPTIONS.projectType.length;

/** Which questions each route asks, in display order. `question` asks nothing on purpose. */
export const ROUTE_FIELDS: Record<EnquiryRoute, readonly ChoiceField[]> = {
  project: ["projectType", "budget", "timeline"],
  question: [],
  hiring: ["engagement", "timeline"],
  hello: ["heardVia"],
  check: [],
};

/**
 * Required for the client's nudge ONLY. The server never rejects a submission over
 * a missing choice — required-ness belongs in the form, never in a 400.
 */
export const ROUTE_REQUIRED: Record<EnquiryRoute, readonly ChoiceField[]> = {
  project: ["projectType"],
  question: [],
  hiring: ["engagement"],
  hello: [],
  check: [],
};

/**
 * Inbox-facing English, never shown in the UI.
 *
 * The recipient reads one language regardless of the visitor's locale cookie, so a
 * French enquiry must not arrive with French labels to be translated back. The i18n
 * catalogues own what the visitor sees; this owns what the inbox sees.
 */
export const EN_ROUTE_LABELS: Record<EnquiryRoute, string> = {
  project: "New project",
  question: "Quick question",
  hiring: "Hiring / contract",
  hello: "Hello",
  check: "Store check",
};

export const EN_FIELD_LABELS: Record<ChoiceField, string> = {
  projectType: "Type",
  budget: "Budget",
  timeline: "Timeline",
  engagement: "Engagement",
  heardVia: "Found via",
};

export const EN_LABELS: Record<ChoiceField, Record<string, string>> = {
  projectType: {
    ecommerce: "Online store (PrestaShop, Magento, Shopify)",
    legacy: "Upgrade or repair",
    aiAgents: "AI features",
    webApp: "Web app (Laravel, Next.js)",
    mobile: "Mobile (Flutter)",
    unsure: "Not sure yet",
  },
  budget: {
    under1k: "Under EUR 1k",
    from1to5k: "EUR 1k-5k",
    from5to15k: "EUR 5k-15k",
    over15k: "EUR 15k+",
    undecided: "Not defined yet",
  },
  timeline: {
    asap: "ASAP",
    month: "Within a month",
    quarter: "This quarter",
    exploring: "Just exploring",
  },
  engagement: {
    fulltime: "Full-time employment",
    contract: "Contract (B2B)",
    fractional: "Fractional / part-time",
    advisory: "Advisory",
  },
  heardVia: {
    github: "GitHub",
    linkedin: "LinkedIn",
    search: "Search",
    referral: "Referral",
    event: "Conference or meetup",
    other: "Elsewhere",
  },
};

/**
 * The short name of a store, from whatever was typed or pasted as its address:
 * "https://www.Boutique.fr/accueil?x=1" → "boutique.fr".
 *
 * Plain string work rather than `new URL()`, which throws on "ma boutique" and turns
 * "épicerie.fr" into "xn--picerie-9xa.fr". The form shows the result back to the visitor
 * and the mailer puts it in the subject, so it has to stay readable in both places.
 */
export function storeDomain(input: string): string {
  return input
    .trim()
    .replace(/^[a-z]+:\/\//i, "")
    .replace(/^www\./i, "")
    .split(/[/?#]/)[0]
    .toLowerCase()
    .slice(0, 100);
}

/** Narrowing guard for a value that arrived over the wire. */
export function isRoute(value: unknown): value is EnquiryRoute {
  return typeof value === "string" && (ROUTES as readonly string[]).includes(value);
}

/**
 * The longest value the route accepts per field, once trimmed: generous enough for a real
 * enquiry, small enough to bound what goes to the MTA. The forms never send what the route
 * refuses, because a refused payload is gone, and with the spam trap filled it would be
 * dropped without a word to the visitor. The short fields use these numbers as maxLength.
 * The message is checked on sending instead, because maxLength would cut a long paste
 * without a word: there the text stays in the box, with an error giving both lengths.
 */
export const FIELD_LIMITS = {
  name: 100,
  email: 254,
  subject: 200,
  message: 5000,
  store: 300,
  page: 200,
} as const;

/**
 * The control characters a message loses on the way in; line breaks and tabs stay. The
 * route removes them before it measures the text, and the contact form does the same
 * before it counts and sends it, so the two agree on its length.
 */
export const CONTROL_CHARS_KEEP_BREAKS = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g;
