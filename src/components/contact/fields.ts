/**
 * What the two forms on the site share: the contact router on /contact and the store
 * check (StoreCheck, on its own or inside CheckSection). Same drawn inputs, same rules,
 * same errors.
 */

/**
 * An empty field is only its edge, so the edge takes the control colour (3:1 or more)
 * rather than the hairline that separates plates (1.42:1, which disappears on a bright
 * screen). The keyboard ring is the site's own, from globals.css, square like every
 * other ring.
 *
 * The error edge hangs off aria-invalid, the state the field already announces, so it
 * cannot drift from what a screen reader hears. It is written after hover and focus in
 * the generated CSS, so it wins over both: validation puts the cursor in the first wrong
 * field, and a red border appended as a plain class lost to the grey one and never
 * showed. Two pixels, the second drawn inside, so nothing moves.
 *
 * Windows contrast themes give every border one system colour and drop the inner ring
 * (a box-shadow), so there the wrong field's edge turns dashed instead: still one
 * pixel, still nothing moves.
 */
export const FIELD =
  "w-full rounded-[2px] border border-control bg-surface px-4 py-3 text-base text-ink placeholder:text-ink-faint transition-colors duration-200 hover:border-ink-faint focus:border-accent focus-visible:rounded-none disabled:opacity-60 aria-invalid:border-danger aria-invalid:inset-ring aria-invalid:inset-ring-danger aria-invalid:forced-colors:border-dashed";

/**
 * What a field asks, read before typing: 14 px in the body face and the ink, in sentence
 * case as the messages are written. It was 12 px wide-spaced mono capitals in the muted
 * ink, refined to a designer's eye and hard work at arm's length. ChoiceGroup's legends
 * share LABEL_TEXT, with more room above the chips.
 */
export const LABEL_TEXT = "block text-sm font-medium leading-snug text-ink";
export const LABEL = "mb-2 " + LABEL_TEXT;

/**
 * The same loose pattern the route uses. Duplicated rather than imported because the route is
 * not client-safe, and deliberately loose for the same reason it is there: address syntax is
 * not worth policing beyond "could plausibly be delivered". This check exists so the
 * overwhelmingly common failure — a fat-fingered address — is caught here with the field
 * flagged, rather than coming back as a 400 the client cannot attribute to anything.
 */
export const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Whether this page was reloaded or reached with Back or Forward. The browser may then
 * have put the visitor's earlier values back in the fields before the script ran (Firefox
 * does on a normal reload): the forms keep them, but do not report them as a new start.
 */
export function valuesMayBeRestored(): boolean {
  const [entry] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
  return entry?.type === "reload" || entry?.type === "back_forward";
}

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
