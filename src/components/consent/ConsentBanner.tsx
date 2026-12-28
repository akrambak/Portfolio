"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import {
  OPEN_CONSENT_EVENT,
  readConsent,
  saveConsent,
  type ConsentState,
} from "@/lib/consent";
import { Link } from "@/i18n/navigation";

/**
 * Accept and Reject carry identical weight and sit side by side — the CNIL's line is
 * that refusing must be as easy as accepting, and a greyed-out "reject" or one hidden
 * behind "customise" is what it fines. Closing the page without choosing is not
 * consent: nothing optional loads until a button is pressed.
 *
 * A strip along the bottom at every width, not a floating card. The card was 416 × 269 px
 * in the corner where the hero's trust figures sit on a laptop, and a bar over the form's
 * fields on a phone, so on a first visit the proof and the form were what it hid.
 *
 * It is in the served page, and first in it:
 * - from the first paint, instead of sliding in once the scripts have run, under a thumb
 *   already on its way to a field. Whether it shows before React runs is settled in
 *   globals.css, from the attribute CONSENT_BOOTSTRAP sets on <html>;
 * - first in reading and Tab order, so the keyboard meets it before the page it covers.
 *   It used to come after the whole page, 43 stops away from the form it sat on.
 * While it is up, the page keeps its height free at the bottom (see --consent-h below),
 * so nothing a visitor tabs to or scrolls down to stays hidden under it.
 *
 * Non-modal (it must not trap a visitor who only came to read), so it is a region, not a
 * dialog. It takes focus when reopened from the footer, since that is a deliberate
 * request, and gives focus back when it closes.
 */
const BUTTON =
  "inline-flex h-11 w-full cursor-pointer items-center justify-center whitespace-nowrap rounded-[2px] border border-control px-3 font-mono text-xs tracking-tight text-ink transition-colors duration-200 hover:border-accent hover:text-accent sm:px-4";

const CATEGORIES = ["analytics", "marketing"] as const;

const TABBABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** The first element the keyboard can reach after `root`: on a first visit, the skip link. */
function nextAfter(root: HTMLElement): HTMLElement | null {
  for (const element of document.querySelectorAll<HTMLElement>(TABBABLE)) {
    if (root.contains(element) || element.getClientRects().length === 0) continue;
    if (root.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING) return element;
  }
  return null;
}

export function ConsentBanner() {
  const t = useTranslations("consent");
  const headingId = useId();
  const rootRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Open in the served page, for everyone: the server cannot see the cookie of a static
  // page, so CSS hides the strip from visitors who have answered until React takes over.
  const [open, setOpen] = useState(true);
  const [live, setLive] = useState(false);
  const [customising, setCustomising] = useState(false);
  const [draft, setDraft] = useState<ConsentState>({
    analytics: false,
    marketing: false,
  });
  /** Bumped by every reopen from the footer: see the effect that moves focus. */
  const [focusRequest, setFocusRequest] = useState(0);
  /** The footer button that reopened the strip, to give focus back to. */
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setLive(true);
    if (readConsent()) setOpen(false);

    const reopen = () => {
      const active = document.activeElement;
      opener.current = active instanceof HTMLElement && active !== document.body ? active : null;
      setDraft(readConsent() ?? { analytics: false, marketing: false });
      setCustomising(true);
      setOpen(true);
      setFocusRequest((count) => count + 1);
    };
    window.addEventListener(OPEN_CONSENT_EVENT, reopen);
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, reopen);
  }, []);

  // A counter, not `open`: on a first visit the strip is already open, setOpen(true)
  // changes nothing, and focus would stay on the footer button, under the panel.
  useEffect(() => {
    if (focusRequest > 0) headingRef.current?.focus();
  }, [focusRequest]);

  // The strip's height, on <html>, while it is up. globals.css turns it into scroll
  // padding, so the browser keeps a focused control clear of the strip instead of leaving
  // it underneath (WCAG 2.4.11), and into room under the page, so its last row can scroll
  // above it. Measured, because the panel opened by "Choisir" is several times taller.
  useEffect(() => {
    const root = rootRef.current;
    if (!open || !root) return;
    const html = document.documentElement;
    const sync = () => html.style.setProperty("--consent-h", `${root.offsetHeight}px`);
    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(root);
    return () => {
      observer.disconnect();
      html.style.removeProperty("--consent-h");
    };
  }, [open]);

  const decide = (state: ConsentState) => {
    const root = rootRef.current;
    const active = document.activeElement;
    const byKeyboard =
      root !== null &&
      active instanceof HTMLElement &&
      root.contains(active) &&
      active.matches(":focus-visible");
    // Worked out while the strip is still in the document.
    const next = byKeyboard && root ? nextAfter(root) : null;

    saveConsent(state);
    setOpen(false);
    setCustomising(false);

    // Removing the strip would drop focus to the top of the document. Give it back to
    // the footer button that reopened it, whatever the input, so keyboard and screen
    // reader users keep their place; only a keyboard choice may scroll the page to it, so
    // a mouse choice moves nothing on screen. After a first-visit choice made with the
    // keyboard, move on to what follows the strip.
    const back = opener.current;
    opener.current = null;
    if (back?.isConnected) back.focus({ preventScroll: !byKeyboard });
    else next?.focus();
  };

  // Removed on state, not after an exit animation: under a starved frame loop an
  // AnimatePresence exit can hang, leaving a banner on screen after the choice was
  // made — the same reasoning as the contact form's receipt. Nothing moves on the way
  // in either: it is in the page from the start.
  if (!open) return null;

  return (
    <section
      ref={rootRef}
      data-consent-banner={live ? "live" : "static"}
      // It now comes before the page in the HTML: keep its sentence out of search snippets.
      data-nosnippet=""
      aria-labelledby={headingId}
      className="fixed inset-x-0 bottom-0 z-[60] max-h-[calc(100dvh-3.5rem)] overflow-y-auto border-t-2 border-ink bg-surface"
    >
      <div className="mx-auto max-w-6xl px-4 pb-[max(0.625rem,env(safe-area-inset-bottom))] pt-2.5 sm:px-8 md:py-3.5">
        <h2
          id={headingId}
          ref={headingRef}
          tabIndex={-1}
          className={
            customising
              ? "font-mono text-xs uppercase tracking-[0.16em] text-ink focus-visible:outline-none"
              : "sr-only"
          }
        >
          {t("title")}
        </h2>

        {customising && (
          <fieldset className="mb-4 mt-3 max-w-2xl space-y-3 border-b border-hairline pb-4">
            <legend className="sr-only">{t("customise")}</legend>

            <div className="flex gap-3">
              <input
                type="checkbox"
                checked
                disabled
                aria-describedby={`${headingId}-necessary`}
                className="mt-1 h-4 w-4 shrink-0 accent-[var(--accent)]"
                id={`${headingId}-necessary-input`}
              />
              <label htmlFor={`${headingId}-necessary-input`} className="text-sm">
                <span className="font-medium text-ink">{t("necessaryTitle")}</span>{" "}
                <span className="font-mono text-[0.68rem] uppercase tracking-[0.12em] text-ink-faint">
                  {t("alwaysOn")}
                </span>
                <span id={`${headingId}-necessary`} className="mt-0.5 block text-ink-muted">
                  {t("necessaryBody")}
                </span>
              </label>
            </div>

            {CATEGORIES.map((category) => (
              <div key={category} className="flex gap-3">
                <input
                  type="checkbox"
                  id={`${headingId}-${category}`}
                  checked={draft[category]}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      [category]: event.target.checked,
                    }))
                  }
                  className="mt-1 h-4 w-4 shrink-0 cursor-pointer accent-[var(--accent)]"
                />
                <label htmlFor={`${headingId}-${category}`} className="cursor-pointer text-sm">
                  <span className="font-medium text-ink">{t(`${category}Title`)}</span>
                  <span className="mt-0.5 block text-ink-muted">{t(`${category}Body`)}</span>
                </label>
              </div>
            ))}
          </fieldset>
        )}

        <div className="flex flex-col gap-2 md:flex-row md:items-center md:gap-8">
          {/* Two lines on a phone: the policy's full name would start a third, and every
              line here is a line of the form hidden under the strip. */}
          <p className="text-[0.8rem] leading-snug text-ink-muted md:flex-1 md:text-[0.8125rem]">
            {t("body")}{" "}
            <Link
              href="/privacy"
              className="text-accent underline decoration-hairline-strong underline-offset-4 hover:text-ink"
            >
              <span className="lg:hidden">{t("learnMoreShort")}</span>{" "}
              <span className="hidden lg:inline">{t("learnMore")}</span>
            </Link>
          </p>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 md:shrink-0 md:flex-nowrap">
            {/* Two equal columns: the same size whatever the length of each label. */}
            <div className="grid min-w-0 flex-1 grid-cols-2 gap-2 md:flex-none">
              <button
                type="button"
                className={BUTTON}
                onClick={() => decide({ analytics: false, marketing: false })}
              >
                {t("reject")}
              </button>
              <button
                type="button"
                className={BUTTON}
                onClick={() => decide({ analytics: true, marketing: true })}
              >
                {t("accept")}
              </button>
            </div>

            {customising ? (
              <button
                type="button"
                className={BUTTON + " basis-full md:w-auto md:basis-auto"}
                onClick={() => decide(draft)}
              >
                {t("save")}
              </button>
            ) : (
              // Short on screen so the strip stays one row on a phone; the full wording is
              // its name for screen readers, and it starts with the visible word.
              <button
                type="button"
                onClick={() => setCustomising(true)}
                aria-label={t("customise")}
                className="inline-flex h-11 shrink-0 cursor-pointer items-center whitespace-nowrap px-1 font-mono text-xs text-ink-muted underline decoration-hairline-strong underline-offset-4 transition-colors duration-200 hover:text-ink"
              >
                {t("choose")}
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

/** The footer's way back in. A GDPR requirement: withdrawing must be as easy as giving. */
export function ConsentSettingsButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT_EVENT))}
      className="flex min-h-11 cursor-pointer items-center font-mono text-xs text-ink-faint transition-colors duration-200 hover:text-ink"
    >
      {label}
    </button>
  );
}
