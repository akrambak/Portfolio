import { getRequestConfig } from "next-intl/server";
import { hasLocale } from "next-intl";
import { finishAll } from "./copy";
import { routing } from "./routing";

/**
 * The locale now comes from the URL segment, not a cookie. Reading `cookies()`
 * here used to force every page to render per request; the segment lets pages
 * prerender once per locale.
 */
export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;

  return {
    locale,
    // Prices filled in and French spacing made no-break: see copy.ts.
    messages: finishAll(locale, (await import(`../../messages/${locale}.json`)).default),
  };
});
