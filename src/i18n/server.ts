import "server-only";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import type { Locale } from "./config";
import { routing } from "./routing";

/**
 * The first line of every page under `[locale]`: refuse an unknown locale, then hand
 * the known one to next-intl.
 *
 * The middleware skips any path with a file extension, so `/llms.txt`, `/ads.txt` or
 * `/wp-login.php` reaches the router as the home page of the *locale* "llms.txt". The
 * layout does answer 404 for that, but Next renders the page alongside its layout, and
 * a page that formats a date with "llms.txt" throws a RangeError first. Visitors and
 * crawlers got a 500 for a file that simply does not exist.
 *
 * Use this instead of `setRequestLocale` in any new page, and in `generateMetadata`
 * wherever the locale is used to look something up.
 */
export function enterLocale(locale: string): asserts locale is Locale {
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
}
