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

/**
 * The last step between a string as written and a string as shown: prices filled in
 * from src/config/prices.ts, then French spacing. A misspelt price name throws, so it
 * fails the build instead of shipping "[[upgarde]]" to a visitor.
 */
export function finishCopy(locale: Locale, text: string): string {
  const priced = text.replace(PRICE_TOKEN, (token, name: string) => {
    if (!(name in PRICES)) throw new Error(`Unknown price ${token} in the ${locale} copy`);
    return formatEuro(locale, PRICES[name as keyof typeof PRICES]);
  });
  return locale === "fr" ? noBreakFrench(priced) : priced;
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
