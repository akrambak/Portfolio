import { PRICES } from "@/config/prices";
import type { Locale } from "./config";

/** "€1,500" in English, "1 500 €" in French (with no-break spaces, from Intl). */
export function formatEuro(locale: Locale, amount: number): string {
  return new Intl.NumberFormat(locale === "fr" ? "fr-FR" : "en-IE", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(amount);
}

const PRICE_TOKEN = /\[\[(\w+)\]\]/g;

/**
 * French puts a space before ? ! : ; » € % and after «, and that space must not break:
 * otherwise "350" ends one line and "€" opens the next, which on a phone happens all
 * the time. Copy is typed with ordinary spaces, because that is what people type and
 * what a search finds. This swaps them for no-break spaces on the way out.
 */
function noBreakFrench(text: string): string {
  return text.replace(/ (?=[?!:;»€%])/g, " ").replaceAll("« ", "« ");
}

/*
 * No lookbehind in the patterns below: Safari before 16.4 cannot parse one, and would
 * reject the whole script should this module ever reach the browser.
 */

/**
 * Left untouched by every step: an address that starts with http://, https://, www.,
 * mailto: or tel: (up to the next space), a bare e-mail address, and the target of a
 * [label](target) link, which may be a site path or a #fragment.
 */
const LINK_OR_MAIL =
  /(?:https?:\/\/|mailto:|tel:|www\.)\S+|[\w.+-]+@[\w-]+(?:\.[\w-]+)+|\]\([^)\s]+/g;

/**
 * The same, plus a bare domain name such as "e-boutique.fr": the name only, since a path
 * after it is not covered. It also catches file names (index.php), "Node.js" and words
 * glued by a full stop. None of these can hold an apostrophe, so only the joiner step
 * leaves them alone, and the apostrophe beside one ("l'index.php") is still curled.
 */
const ADDRESS = new RegExp(
  `${LINK_OR_MAIL.source}|\\b[\\w-]+(?:\\.[\\w-]+)*\\.[a-z]{2,}\\b`,
  "g",
);

/** Applies `change` to the text between the matches of `skip`, which pass through untouched. */
function outsideAddresses(
  text: string,
  change: (part: string) => string,
  skip: RegExp = ADDRESS,
): string {
  let out = "";
  let last = 0;
  for (const match of text.matchAll(skip)) {
    out += change(text.slice(last, match.index)) + match[0];
    last = match.index + match[0].length;
  }
  return out + change(text.slice(last));
}

/**
 * The key typed for an apostrophe is the typewriter's straight tick, which the body face
 * draws as a vertical stroke. Between two letters (l'adresse, store's) the apostrophe is
 * always the typographic one, so it is swapped on the way out, like the spaces above.
 */
function curlyApostrophes(text: string): string {
  return text.replace(/(\p{L})'(?=\p{L})/gu, "$1\u2019");
}

const WORD_JOINER = "\u2060";
const PRONOUN = "(?:je|tu|il|elle|on|nous|vous|ils|elles|ce|moi|toi|le|la|les|lui|leur|en|y)";
/** The hyphen before an inverted or attached pronoun: pourrait-elle, a-t-il, dites-moi. */
const BEFORE_PRONOUN = new RegExp(`(\\p{L})-(?=(?:t-)?${PRONOUN}(?![\\p{L}-]))`, "gu");
/** The hyphen of e-mail and e-commerce, where the e begins a word. */
const AFTER_E = /(^|[^\p{L}])([eE])-(?=\p{L})/gu;

/**
 * A line may break after any hyphen, which leaves "e-" alone at the end of one line or
 * "pourrait-" waiting for its "elle". A word joiner after the hyphen forbids that break
 * and draws nothing in a browser (the share images take it out: src/lib/seo/ogPlate.tsx);
 * the headline face has no non-breaking hyphen to use instead. A string with no space
 * (an id, a slug, a lone label) is left as it is, and so are the link targets and the
 * addresses ADDRESS lists in a sentence (of a bare domain, the name only, not a path
 * after it): a joiner inside "/blog/tech-en/" would break the link.
 */
function wholeFrenchWords(text: string): string {
  if (!/\s/.test(text)) return text;
  return outsideAddresses(text, (part) =>
    part.replace(AFTER_E, `$1$2-${WORD_JOINER}`).replace(BEFORE_PRONOUN, `$1-${WORD_JOINER}`),
  );
}

/**
 * The last step between a string as written and a string as shown: prices filled in
 * from src/config/prices.ts, typographic apostrophes, then French spacing and whole
 * words. A misspelt price name throws, so it fails the build instead of shipping
 * "[[upgarde]]" to a visitor.
 */
export function finishCopy(locale: Locale, text: string): string {
  const priced = text.replace(PRICE_TOKEN, (token, name: string) => {
    if (!(name in PRICES)) throw new Error(`Unknown price ${token} in the ${locale} copy`);
    return formatEuro(locale, PRICES[name as keyof typeof PRICES]);
  });
  const curled = outsideAddresses(priced, curlyApostrophes, LINK_OR_MAIL);
  return locale === "fr" ? wholeFrenchWords(noBreakFrench(curled)) : curled;
}

/** The same, for every string inside a content object or a whole message catalogue. */
export function finishAll<T>(locale: Locale, value: T): T {
  if (typeof value === "string") return finishCopy(locale, value) as T;
  if (Array.isArray(value)) return value.map((entry) => finishAll(locale, entry)) as T;
  if (value !== null && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, entry]) => [key, finishAll(locale, entry)]),
    ) as T;
  }
  return value;
}
