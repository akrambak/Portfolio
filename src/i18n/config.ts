export const locales = ["en", "fr"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "en";

export const localeNames: Record<Locale, string> = {
  en: "English",
  fr: "Français",
};

/**
 * The language every article is written in, on both sites. Wherever an article's own
 * words appear (title, excerpt, tags, category, body), they carry it, so a French screen
 * reader switches voice instead of reading English words as French.
 */
export const POST_LANG: Locale = "en";
