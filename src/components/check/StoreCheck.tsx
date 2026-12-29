"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useLocale, useTranslations } from "next-intl";
import { EMAIL, FIELD, LABEL, errorKey, valuesMayBeRestored } from "@/components/contact/fields";
import { FieldError } from "@/components/contact/FieldError";
import { CornerBrackets } from "@/components/schematic/CornerBrackets";
import { Rule } from "@/components/schematic/Rule";
import { ArrowRight, CTALink } from "@/components/ui/CTALink";
import { configured, site } from "@/config/site";
import { Link } from "@/i18n/navigation";
import { newEventId, sha256Email, track } from "@/lib/analytics/events";
import { leadValue } from "@/lib/analytics/leadValue";
import { FIELD_LIMITS, storeDomain } from "@/lib/enquiry";
import { dist, drawVariants, dur, ease } from "@/lib/motion";

type Status = "idle" | "submitting" | "success" | "error";

/** Enough to tell "maboutique.fr" from "ma boutique" or an email in the wrong box. */
const STORE = /^[^\s.@]+(\.[^\s.@]+)+(:\d+)?$/;

const GET = ["version", "missing", "first"] as const;

/**
 * The submit label with its arrow after the last word, never on a line of its own. As a
 * flex item beside the label, the arrow sat at the button's edge, 45 to 65 px from a
 * label on two lines.
 */
function LabelWithArrow({ label }: { label: string }) {
  const cut = label.lastIndexOf(" ") + 1;
  return (
    <span>
      {label.slice(0, cut)}
      <span className="whitespace-nowrap">
        {label.slice(cut)}
        <ArrowRight className="ml-2 inline-block align-middle" />
      </span>
    </span>
  );
}

interface StoreCheckProps {
  /** Which copy of the form this is, e.g. "hero" or "service_gpsr". Analytics only. */
  location: string;
  /** h2 under the page's h1, h3 when the form sits inside a titled section. */
  level?: 2 | 3;
  className?: string;
}

/**
 * The free store check: a store's address, an email, one button.
 *
 * Two fields because that is all the answer needs. Everything the contact form asks
 * (project type, budget, timeline) is either visible on the store itself or better
 * asked in the reply, and each extra question loses people who were ready to write.
 *
 * Rules shared with ContactRouter, for the same reasons given there: nothing submits
 * before hydration (a native GET would put the email in the address bar), the receipt
 * renders on state rather than after an animation, and focus moves to it.
 */
export function StoreCheck({ location, level = 2, className = "" }: StoreCheckProps) {
  const t = useTranslations("storeCheck");
  const tErrors = useTranslations("contactSection");
  const locale = useLocale();
  const reduced = useReducedMotion();
  const uid = useId();
  const Heading = level === 2 ? "h2" : "h3";

  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLHeadingElement>(null);
  const started = useRef(false);
  // Set by "send another": once the form is back, the keyboard goes to its first field
  // instead of being left on a button that no longer exists.
  const refocus = useRef(false);

  // `leave_empty` is the spam trap, see the hidden field below.
  const [values, setValues] = useState({ store: "", email: "", leave_empty: "" });
  const [errors, setErrors] = useState<{ store?: string; email?: string }>({});
  const [status, setStatus] = useState<Status>("idle");
  const [failure, setFailure] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    // What was typed before the script started is in the fields but not in the state,
    // and the render that follows would wipe it: take it over first. That typing began
    // the form, which the focus before the script could not report. Values the browser
    // put back on a reload or Back are kept too, but not reported as a new start. `location`
    // is listed because form_start reads it: it never changes on a mounted form, as a
    // navigation remounts the page. Run again in development (an edit, or Strict Mode
    // after a navigation), the effect reads the fields again, and `started` keeps
    // form_start to one.
    const form = formRef.current;
    if (!form) return;
    const typed = (name: string) => (form.elements.namedItem(name) as HTMLInputElement | null)?.value ?? "";
    const kept = { store: typed("store"), email: typed("email"), leave_empty: typed("leave_empty") };
    setValues(kept);
    setHydrated(true);
    const wrote = Boolean(kept.store.trim() || kept.email.trim()) && !valuesMayBeRestored();
    if (!started.current && (wrote || form.contains(document.activeElement))) {
      started.current = true;
      track("form_start", { lead_route: "check", form_location: location });
    }
  }, [location]);

  useEffect(() => {
    if (status === "success") successRef.current?.focus();
    if (status === "idle" && refocus.current) {
      refocus.current = false;
      formRef.current?.querySelector<HTMLElement>("[name=\"store\"]")?.focus();
    }
  }, [status]);

  /** Enter in the address field moves on to the e-mail instead of sending half a form. */
  const handleStoreKey = (event: React.KeyboardEvent<HTMLInputElement>) => {
    // keyCode 229: Safari sends the Enter that confirms an IME word after the composition
    // has ended, so isComposing alone would let it through.
    if (event.key !== "Enter" || event.nativeEvent.isComposing || event.keyCode === 229) return;
    event.preventDefault();
    formRef.current?.querySelector<HTMLElement>("[name=\"email\"]")?.focus();
  };

  const submitting = status === "submitting";

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  };

  const handleFocus = () => {
    if (started.current) return;
    started.current = true;
    track("form_start", { lead_route: "check", form_location: location });
  };

  const validate = () => {
    const found: { store?: string; email?: string } = {};
    if (!values.store.trim()) found.store = t("errorStore");
    else if (!STORE.test(storeDomain(values.store))) found.store = t("errorStoreFormat");
    if (!values.email.trim()) found.email = t("errorEmail");
    else if (!EMAIL.test(values.email.trim())) found.email = tErrors("errorEmail");
    return found;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const found = validate();
    setErrors(found);
    const first = found.store ? "store" : found.email ? "email" : null;
    if (first) {
      setStatus("idle");
      setFailure(null);
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    setStatus("submitting");
    setFailure(null);

    // Shared with the server's Conversions API call, so Meta counts the lead once.
    const eventId = newEventId();

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          route: "check",
          ...values,
          locale,
          page: window.location.pathname,
          event_id: eventId,
        }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        track("form_error", {
          lead_route: "check",
          error_code: String(data?.code ?? response.status),
          form_location: location,
        });
        setFailure(tErrors(errorKey(data?.code)));
        setStatus("error");
        return;
      }

      setStatus("success");
      // With the trap filled, the server marks the message as possible spam, or drops it
      // with its e-mail kept in the log; either way it is not counted as a lead, here or
      // in the server's Conversions API call.
      if (!values.leave_empty.trim()) reportLead(eventId, values.email);
    } catch {
      // fetch rejects only when the request never got an answer.
      track("form_error", {
        lead_route: "check",
        error_code: "network",
        form_location: location,
      });
      setFailure(tErrors("unexpectedError"));
      setStatus("error");
    }
  };

  /** After the receipt is on screen, never before: hashing is async. */
  const reportLead = (eventId: string, email: string) => {
    void sha256Email(email).then((hash) => {
      track("generate_lead", {
        lead_route: "check",
        value: leadValue("check"),
        currency: "EUR",
        event_id: eventId,
        form_location: location,
        ...(hash ? { user_data: { sha256_email_address: hash } } : {}),
      });
    });
  };

  const reset = () => {
    refocus.current = true;
    setStatus("idle");
    setFailure(null);
    setErrors({});
  };

  if (status === "success") {
    return (
      <motion.div
        initial={{ opacity: 0, y: reduced ? 0 : dist.item }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduced ? 0 : dur.base, ease: ease.out }}
        className={"relative border border-hairline-strong bg-surface p-6 sm:p-7 " + className}
      >
        <CornerBrackets active />
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="square"
          className="h-7 w-7 text-ok"
        >
          <motion.path
            d="M3 12.5 L9.5 19 L21 5"
            vectorEffect="non-scaling-stroke"
            variants={drawVariants(reduced, 0.1)}
            initial="hidden"
            animate="visible"
          />
        </svg>

        <Heading
          ref={successRef}
          tabIndex={-1}
          className="mt-5 font-display text-xl font-medium tracking-[-0.02em] text-ink [overflow-wrap:anywhere] focus-visible:outline-none"
        >
          {t("successTitle", { store: storeDomain(values.store) })}
        </Heading>
        <p className="mt-2.5 text-sm leading-relaxed text-ink-muted [overflow-wrap:anywhere]">
          {t("successBody", { email: values.email.trim() })}
        </p>

        {(configured(site.links.calendly) || site.phone) && (
          <>
            <Rule className="my-6" />
            <p className="text-sm leading-relaxed text-ink-muted">{t("successTalk")}</p>
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
              {configured(site.links.calendly) && (
                <CTALink
                  href={site.links.calendly}
                  external
                  trackId="book_call"
                  trackLocation={`${location}_thanks`}
                >
                  {t("successBook")}
                  <ArrowRight />
                </CTALink>
              )}
              {site.phone && (
                <a
                  href={`tel:${site.phone.href}`}
                  data-track-location={`${location}_thanks`}
                  className="whitespace-nowrap font-mono text-sm text-accent underline decoration-control underline-offset-4 transition-colors duration-200 hover:text-ink"
                >
                  {site.phone.label}
                </a>
              )}
            </div>
          </>
        )}

        <button
          type="button"
          onClick={reset}
          className="mt-6 cursor-pointer font-mono text-xs text-ink-muted underline decoration-control underline-offset-4 transition-colors duration-200 hover:text-ink"
        >
          {t("successAgain")}
        </button>
      </motion.div>
    );
  }

  return (
    <div className={"relative border border-hairline-strong bg-surface p-6 sm:p-7 " + className}>
      <CornerBrackets active />

      {/*
        On a phone the card is cut to what comes before the first field: a one-line title,
        and the two promises moved under the button (below), where the doubt arises. The
        fields then start inside the first screen instead of below it.

        The title is one string, and only the words a phone drops are hidden there, marked
        <long> in the message (none in English, which is already short). Two copies, one
        hidden at each width, would read twice to anything that ignores the CSS.
      */}
      <Heading className="font-display text-xl font-medium tracking-[-0.02em] text-ink sm:text-2xl">
        {t.rich("title", {
          long: (chunks) => <span className="hidden sm:inline">{chunks}</span>,
        })}
      </Heading>
      <p className="mt-2 hidden text-sm leading-relaxed text-ink-muted sm:block">{t("lede")}</p>

      <form
        ref={formRef}
        onSubmit={handleSubmit}
        onFocus={handleFocus}
        noValidate
        aria-busy={submitting}
        className="mt-5 space-y-4"
      >
        <div>
          <label htmlFor={`${uid}-store`} className={LABEL}>
            {t("store")}
          </label>
          <input
            id={`${uid}-store`}
            name="store"
            type="text"
            inputMode="url"
            autoComplete="url"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            placeholder={t("storePlaceholder")}
            enterKeyHint="next"
            maxLength={FIELD_LIMITS.store}
            value={values.store}
            onChange={handleChange}
            onKeyDown={handleStoreKey}
            disabled={submitting}
            aria-invalid={Boolean(errors.store) || undefined}
            aria-describedby={errors.store ? `${uid}-store-error` : undefined}
            className={FIELD}
          />
          {errors.store && <FieldError id={`${uid}-store-error`}>{errors.store}</FieldError>}
        </div>

        <div>
          <label htmlFor={`${uid}-email`} className={LABEL}>
            {t("email")}
          </label>
          <input
            id={`${uid}-email`}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            enterKeyHint="send"
            maxLength={FIELD_LIMITS.email}
            value={values.email}
            onChange={handleChange}
            disabled={submitting}
            aria-invalid={Boolean(errors.email) || undefined}
            aria-describedby={errors.email ? `${uid}-email-error` : undefined}
            className={FIELD}
          />
          {errors.email && <FieldError id={`${uid}-email-error`}>{errors.email}</FieldError>}
        </div>

        {/* Spam trap, as in ContactRouter: off-screen, unreachable by keyboard, under a
            name and a label no address book holds. Never add a real field named
            leave_empty or company: the API reads both as the trap. */}
        <div aria-hidden="true" className="absolute left-[-9999px] h-0 w-0 overflow-hidden">
          <label htmlFor={`${uid}-leave_empty`}>{tErrors("trapLabel")}</label>
          <input
            id={`${uid}-leave_empty`}
            name="leave_empty"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={values.leave_empty}
            onChange={handleChange}
          />
        </div>

        {/* The body face at 16 px, not 14 px mono: mono is for data, and this is the
            label the visitor acts on, smaller than the text around it until now. Tried
            on this button first, wherever the store check appears (both forms on the home
            page, /services, the service pages, /work and /about), before the other
            buttons follow. Where "Faire vérifier ma boutique gratuitement" takes two lines
            (most phones, the service pages' column), they fit in the same 48 px, so the
            hero's form keeps its place in the first screen; only a third line, with large
            text settings, makes it taller. A plain button until the script runs: see the
            `hydrated` flag in ContactRouter. */}
        <button
          type={hydrated ? "submit" : "button"}
          disabled={submitting || !hydrated}
          className={
            "inline-flex min-h-12 w-full cursor-pointer items-center justify-center rounded-[2px] bg-accent-fill px-3 py-1 text-center font-sans text-base font-medium leading-tight text-balance text-accent-on transition-colors duration-200 hover:bg-ink hover:text-canvas focus-visible:inset-ring-2 focus-visible:inset-ring-accent-on selection:bg-accent-on selection:text-accent-fill [&_svg]:transition-transform [&_svg]:duration-200 hover:[&_svg]:translate-x-0.5" +
            // Sending, the label stays readable (6.24:1, 5.53:1 in dark): at 60% it fell
            // to 3.56:1, just when the visitor checks that something is happening.
            (submitting ? " cursor-wait opacity-80" : "")
          }
        >
          {submitting ? t("sending") : <LabelWithArrow label={t("submit")} />}
        </button>

        {/* The card's introduction, on a phone: see the title above. */}
        <p className="text-center text-sm leading-snug text-ink-muted sm:hidden">{t("lede")}</p>

        <div aria-live="polite" role="status" className="empty:hidden">
          {status === "error" && (
            <p className="text-sm leading-relaxed text-danger">
              {failure}{" "}
              {configured(site.email) && (
                <a
                  href={`mailto:${site.email}`}
                  data-track-location={`${location}_error`}
                  className="underline underline-offset-4"
                >
                  {site.email}
                </a>
              )}
            </p>
          )}
        </div>
      </form>

      {/* Nothing here under 14 px: it is what the visitor gets and what happens to their
          e-mail. The dashes take the faint ink, not the redline, so red in this card can
          only mean an error. */}
      <div className="mt-5 border-t border-hairline pt-4">
        <p className="text-sm font-medium leading-snug text-ink">{t("getTitle")}</p>
        <ul className="mt-2.5 space-y-1.5">
          {GET.map((key) => (
            <li key={key} className="flex gap-2.5 text-sm leading-snug text-ink-muted">
              <span aria-hidden="true" className="mt-[0.55rem] h-px w-2.5 shrink-0 bg-ink-faint" />
              {t(`get.${key}`)}
            </li>
          ))}
        </ul>
        {/* GDPR wants the notice where the data is collected, not only in the footer. */}
        <p className="mt-4 text-sm leading-relaxed text-ink-muted">
          {t.rich("privacyNote", {
            link: (chunks) => (
              <Link
                href="/privacy"
                className="text-accent underline decoration-control underline-offset-4 hover:text-ink"
              >
                {chunks}
              </Link>
            ),
          })}
        </p>
      </div>
    </div>
  );
}
