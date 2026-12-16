/**
 * What the two forms on the site share: the contact router on /contact and the store
 * check on the home and service pages. Same drawn inputs, same rules, same errors.
 */

export const FIELD =
  "w-full rounded-[2px] border border-hairline bg-surface px-4 py-3 text-base text-ink placeholder:text-ink-faint transition-colors duration-200 hover:border-hairline-strong focus:border-accent focus:outline-none focus-visible:outline-none disabled:opacity-60";

export const LABEL =
  "mb-2 block font-mono text-xs uppercase tracking-[0.14em] text-ink-muted";

export const ERROR_NOTE = "mt-2 font-mono text-xs tracking-tight text-accent-2";

/**
 * The same loose pattern the route uses. Duplicated rather than imported because the route is
 * not client-safe, and deliberately loose for the same reason it is there: address syntax is
 * not worth policing beyond "could plausibly be delivered". This check exists so the
 * overwhelmingly common failure — a fat-fingered address — is caught here with the field
 * flagged, rather than coming back as a 400 the client cannot attribute to anything.
 */
export const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * The API answers failures with a stable code, not a sentence: the wording is translated
 * here, and an SMTP error has no business reaching a visitor. Returns a key under
 * `contactSection` in the message catalogues.
 */
export function errorKey(code: unknown) {
  switch (code) {
    case "invalid":
      return "invalid";
    case "rate_limited":
      return "rateLimited";
    case "unavailable":
      return "unavailable";
    case "send_failed":
      return "sendFailed";
    default:
      return "error";
  }
}
