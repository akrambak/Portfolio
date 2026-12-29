"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useTranslations } from "next-intl";
import { dist, drawVariants, dur, ease } from "@/lib/motion";
import { CornerBrackets } from "@/components/schematic/CornerBrackets";
import { FigureLabel } from "@/components/schematic/FigureLabel";
import { Rule } from "@/components/schematic/Rule";
import { ARROW_NUDGE, ArrowRight } from "@/components/ui/CTALink";
import { Link } from "@/i18n/navigation";
import { ChoiceGroup } from "@/components/contact/ChoiceGroup";
import {
  EMAIL,
  FIELD,
  LABEL,
  errorKey,
  valuesMayBeRestored,
} from "@/components/contact/fields";
import { FieldError } from "@/components/contact/FieldError";
import { RouteTiles } from "@/components/contact/RouteTiles";
import {
  TitleBlock,
  type LiveRow,
  type TitleBlockSocial,
} from "@/components/contact/TitleBlock";
import {
  CONTROL_CHARS_KEEP_BREAKS,
  DEFAULT_ROUTE,
  FIELD_LIMITS,
  OPTIONS,
  ROUTE_FIELDS,
  ROUTE_REQUIRED,
  TILES,
  isMulti,
  type ChoiceField,
  type TileRoute,
} from "@/lib/enquiry";
import { newEventId, sha256Email, track } from "@/lib/analytics/events";
import { leadValue } from "@/lib/analytics/leadValue";

type Status = "idle" | "submitting" | "success" | "error";

type Choices = {
  projectType: string[];
  budget: string;
  timeline: string;
  engagement: string;
  heardVia: string;
};

const EMPTY_CHOICES: Choices = {
  projectType: [],
  budget: "",
  timeline: "",
  engagement: "",
  heardVia: "",
};

/** The message as the route measures and mails it: control characters out, then trimmed. */
const cleanMessage = (text: string) => text.replace(CONTROL_CHARS_KEEP_BREAKS, "").trim();

interface ContactRouterProps {
  siteName: string;
  email: string | null;
  phone: { href: string; label: string } | null;
  location: string | null;
  socials: TitleBlockSocial[];
  calendly: string | null;
}

export function ContactRouter({
  siteName,
  email,
  phone,
  location,
  socials,
  calendly,
}: ContactRouterProps) {
  const t = useTranslations();
  const reduced = useReducedMotion();
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLHeadingElement>(null);
  const tilesRef = useRef<HTMLDivElement>(null);
  // Set by "send another": once the form is back, the keyboard goes to the chosen topic,
  // the top of the form, instead of being left on a button that no longer exists.
  const refocus = useRef(false);

  const [route, setRoute] = useState<TileRoute>(DEFAULT_ROUTE);
  const [choices, setChoices] = useState<Choices>(EMPTY_CHOICES);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
    // Spam trap — see the hidden field at the bottom of the form.
    leave_empty: "",
  });
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [announcement, setAnnouncement] = useState("");

  /**
   * Until React attaches, this is a plain <form> with no action — so a submit in that
   * window is a native GET to the current URL, putting the visitor's name, email and
   * message into the address bar, their history, the referrer and the server's access
   * log. The window is short, but the data is exactly the data that must not leak, and
   * the form cannot do anything useful before hydration anyway. So until then the button
   * is disabled, and a plain button rather than a submit one: on reload or Back, Firefox
   * enables a button again once a script has enabled it (its bug 654072), but leaves its
   * type alone, and in a form with no submit button and several text fields, Enter
   * submits nothing.
   */
  const [hydrated, setHydrated] = useState(false);

  // form_start is sent once: on the first focus inside the form that is not sent back to
  // the topic tiles (see handleFocus), the moment a visitor moves from reading to writing,
  // which is the drop-off the funnel report is about; or, when the script starts late, for
  // focus that came before it, and for typing found in the fields unless the page was
  // reloaded or reached with Back or Forward (see the take-over).
  const started = useRef(false);
  // Set once a topic pick is reported, by a click or by the take-over below, so a click
  // that lands just before the take-over is not reported twice.
  const routeReported = useRef(false);
  // The take-over runs once. An edit in development runs the effect again, when another
  // topic's questions may be the only ones left to read; `t` is listed only for the linter.
  const tookOver = useRef(false);

  useEffect(() => {
    if (tookOver.current) return;
    tookOver.current = true;
    // What a visitor typed or picked before the script started is in the fields but not
    // in the state, and the render that follows would put the state back: take it over
    // first. Only the default topic's questions exist yet, beside the four topic tiles.
    // That also began the form, and maybe picked a topic, which the events before the
    // script could not report, so they are sent now, unless a click or a focus since then
    // already was. Values the browser put back on a reload or Back are kept too, but not
    // reported again: that start and that pick belong to the earlier page view.
    const form = formRef.current;
    const focusInForm = Boolean(form?.contains(document.activeElement));
    const restored = valuesMayBeRestored();
    const tile = tilesRef.current?.querySelector<HTMLInputElement>('input[name="route"]:checked')?.value;
    const keptRoute = (TILES as readonly string[]).includes(tile ?? "") ? (tile as TileRoute) : DEFAULT_ROUTE;
    if (keptRoute !== DEFAULT_ROUTE && !routeReported.current) {
      routeReported.current = true;
      // The default topic's questions are about to go. A visitor already among them would
      // be left on nothing, so the keyboard moves to the chosen topic, as after "send
      // another", and the change is announced, as a click on a tile would be.
      const active = document.activeElement;
      if (
        active instanceof HTMLInputElement &&
        (ROUTE_FIELDS[DEFAULT_ROUTE] as readonly string[]).includes(active.name)
      ) {
        tilesRef.current?.querySelector<HTMLElement>('input[name="route"]:checked')?.focus();
      }
      setRoute(keptRoute);
      setAnnouncement(t(`contactRoute.${keptRoute}.formTitle`));
      if (!restored) track("form_route_select", { lead_route: keptRoute });
    }
    if (form) {
      const typed = (name: string) =>
        (form.elements.namedItem(name) as HTMLInputElement | HTMLTextAreaElement | null)?.value ?? "";
      const kept = {
        name: typed("name"),
        email: typed("email"),
        message: typed("message"),
        leave_empty: typed("leave_empty"),
      };
      setFormData(kept);
      for (const field of ROUTE_FIELDS[DEFAULT_ROUTE]) {
        const checked = Array.from(
          form.querySelectorAll<HTMLInputElement>(`input[name="${field}"]:checked`),
          (input) => input.value,
        );
        const next = isMulti(field) ? checked : (checked[0] ?? "");
        setChoices((previous) => ({ ...previous, [field]: next }));
      }
      const wrote = kept.name.trim() || kept.email.trim() || kept.message.trim();
      if (!started.current && ((wrote && !restored) || focusInForm)) {
        started.current = true;
        track("form_start", { lead_route: keptRoute });
      }
    }
    setHydrated(true);
  }, [t]);

  const submitting = status === "submitting";
  const fields = ROUTE_FIELDS[route];

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = event.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
    clearError(name);
  };

  const clearError = (key: string) => {
    setFieldErrors((previous) => {
      if (!previous[key]) return previous;
      const next = { ...previous };
      delete next[key];
      return next;
    });
  };

  const handleChoice = (field: ChoiceField, next: string | string[]) => {
    setChoices((previous) => ({ ...previous, [field]: next }));
    clearError(field);
  };

  // See `started` above. A focus that lands in another topic's questions, still on the
  // page until the swap renders or their exit ends, goes back to the chosen tile: those
  // questions are about to be removed, and the keyboard would be dropped with them.
  const handleFocus = (event: React.FocusEvent<HTMLFormElement>) => {
    const tile = tilesRef.current?.querySelector<HTMLInputElement>('input[name="route"]:checked');
    const questions = (event.target as HTMLElement).closest<HTMLElement>("[data-questions-for]");
    if (tile && questions && questions.dataset.questionsFor !== tile.value) {
      tile.focus();
      return;
    }
    if (started.current) return;
    started.current = true;
    // The checked tile rather than `route`, which lags behind a pick still to render.
    track("form_start", { lead_route: TILES.find((value) => value === tile?.value) ?? route });
  };

  const handleRoute = (next: TileRoute) => {
    setRoute(next);
    routeReported.current = true;
    track("form_route_select", { lead_route: next });
    setFieldErrors({});
    // Arrowing across routes silently rewrites a chunk of the DOM; without this the change is
    // inaudible. Focus is deliberately NOT moved — the radio holds it, and stealing it would
    // break the arrow walk mid-selection.
    setAnnouncement(t(`contactRoute.${next}.formTitle`));
  };

  useEffect(() => {
    if (status === "success") successRef.current?.focus();
    if (status === "idle" && refocus.current) {
      refocus.current = false;
      tilesRef.current?.querySelector<HTMLElement>("input[name=\"route\"]:checked")?.focus();
    }
  }, [status]);

  const answered = (field: ChoiceField) =>
    isMulti(field)
      ? (choices[field] as string[]).length > 0
      : Boolean(choices[field]);

  const total = fields.length + 3;
  const done =
    fields.filter(answered).length +
    [formData.name, formData.email, formData.message].filter((value) =>
      value.trim(),
    ).length;

  const validate = () => {
    const errors: Record<string, string> = {};
    const required = t("contactSection.errorRequired");

    for (const field of ROUTE_REQUIRED[route]) {
      if (!answered(field)) errors[field] = required;
    }
    if (!formData.name.trim()) errors.name = required;
    if (!formData.email.trim()) errors.email = required;
    else if (!EMAIL.test(formData.email.trim()))
      errors.email = t("contactSection.errorEmail");
    const message = cleanMessage(formData.message);
    if (!message) errors.message = required;
    // Checked here rather than cut by maxLength, which would drop the end of a long
    // paste without a word: the text stays in the box, and the error says by how much.
    // Counted as the route counts, and sent as counted (see handleSubmit).
    else if (message.length > FIELD_LIMITS.message)
      errors.message = t("contactSection.errorTooLong", {
        count: message.length,
        max: FIELD_LIMITS.message,
      });

    return errors;
  };

  /** DOM order, so focus lands on the first problem rather than an arbitrary one. */
  const focusFirstInvalid = (errors: Record<string, string>) => {
    for (const key of [...fields, "name", "email", "message"]) {
      if (!errors[key]) continue;
      formRef.current?.querySelector<HTMLElement>(`[name="${key}"]`)?.focus();
      return;
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const errors = validate();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setStatus("idle");
      setError(null);
      focusFirstInvalid(errors);
      return;
    }

    setStatus("submitting");
    setError(null);

    // Only the questions this route actually asked. Switching route mid-form leaves earlier
    // answers in state on purpose, so switching back does not lose them — but they must not
    // ride along into the mail for a route that never asked.
    const payload: Record<string, unknown> = { route, ...formData };
    for (const field of fields) payload[field] = choices[field];
    // The message as validate() counted it, so a paste padded with thousands of blank
    // lines cannot push the request past the route's size cap.
    payload.message = cleanMessage(formData.message);

    // One id for the browser's generate_lead and the server's Conversions API call, so
    // Meta counts the lead once. The server decides on consent from the cookie itself.
    const eventId = newEventId();
    payload.event_id = eventId;

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        track("form_error", {
          lead_route: route,
          error_code: String(errorData?.code ?? response.status),
        });
        throw new Error(t(`contactSection.${errorKey(errorData?.code)}`));
      }

      setStatus("success");
      // With the trap filled, the server marks the message as possible spam, or drops it
      // with its e-mail kept in the log; either way it is not counted as a lead, here or
      // in the server's Conversions API call.
      if (!formData.leave_empty.trim()) reportLead(route, eventId);
    } catch (caught: unknown) {
      // fetch itself rejects with a TypeError when the request never got an answer.
      if (caught instanceof TypeError) {
        track("form_error", { lead_route: route, error_code: "network" });
      }
      let message = t("contactSection.unexpectedError");
      if (caught instanceof Error) message = caught.message;
      else if (typeof caught === "string") message = caught;
      setError(message);
      setStatus("error");
    }
  };

  /**
   * Reported after the receipt is on screen, never before: hashing is async, and the
   * visitor's confirmation must not wait on analytics. Fields a route did not ask are
   * left out, the same rule as the payload.
   */
  const reportLead = (leadRoute: TileRoute, eventId: string) => {
    const asked = new Set<ChoiceField>(fields);
    const pick = (field: ChoiceField) => {
      if (!asked.has(field)) return undefined;
      const value = choices[field];
      return Array.isArray(value) ? value.join(",") || undefined : value || undefined;
    };

    void sha256Email(formData.email).then((hash) => {
      track("generate_lead", {
        lead_route: leadRoute,
        value: leadValue(leadRoute, pick("budget")),
        currency: "EUR",
        event_id: eventId,
        project_type: pick("projectType"),
        budget: pick("budget"),
        timeline: pick("timeline"),
        engagement: pick("engagement"),
        heard_via: pick("heardVia"),
        ...(hash ? { user_data: { sha256_email_address: hash } } : {}),
      });
    });
  };

  const reset = () => {
    refocus.current = true;
    setChoices(EMPTY_CHOICES);
    setFormData({ name: "", email: "", message: "", leave_empty: "" });
    setFieldErrors({});
    setError(null);
    setStatus("idle");
  };

  const routeLabels = TILES.reduce(
    (accumulator, key) => {
      accumulator[key] = {
        label: t(`contactRoute.${key}.label`),
        body: t(`contactRoute.${key}.body`),
      };
      return accumulator;
    },
    {} as Record<TileRoute, { label: string; body: string }>,
  );

  const liveRows: LiveRow[] = fields.filter(answered).map((field) => ({
    key: field,
    label: t(`contactFields.${field}.legend`),
    value: isMulti(field)
      ? (choices[field] as string[])
          .map((value) => t(`contactFields.${field}.options.${value}`))
          .join(", ")
      : t(`contactFields.${field}.options.${choices[field] as string}`),
  }));

  const titleBlockProps = {
    heading: t("contactPage.titleBlock"),
    facts: [
      { key: "drawnBy", label: t("contactPage.drawnBy"), value: siteName },
      {
        key: "location",
        label: t("contactPage.locationLabel"),
        value: location,
      },
      {
        key: "response",
        label: t("contactPage.responseLabel"),
        value: t("contactPage.responseValue"),
      },
    ],
    email,
    phone,
    phoneLabel: t("contactPage.phoneLabel"),
    directLabel: t("contactPage.directLabel"),
    socials,
    calendly,
    bookTitle: t("contactPage.bookTitle"),
    bookBody: t("contactPage.bookBody"),
    bookCta: t("contactPage.bookCta"),
  };

  return (
    <div>
      {/* ------------------------------------------------------------ band A: route */}
      {/*
        Hidden from AT: the caption repeats the fieldset's own legend word for word, and
        FIG. nn is a drafting annotation with nothing to say out loud. Sighted visitors
        see the question once; screen readers hear it once, from the legend.
      */}
      <div aria-hidden="true">
        <FigureLabel n={1}>{t("contactPage.routeLabel")}</FigureLabel>
      </div>
      <div ref={tilesRef} className="mt-5">
        <RouteTiles
          value={route}
          onChange={handleRoute}
          legend={t("contactPage.routeLabel")}
          labels={routeLabels}
          disabled={submitting || status === "success"}
        />
      </div>

      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>

      <Rule className="my-10 sm:my-12" />

      {/* ------------------------------------------------------------- band B: sheet */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.65fr)] lg:gap-16">
        <div className="min-w-0">
          {/*
            A plain conditional, deliberately not an AnimatePresence swap.

            Under mode="wait" the incoming child is held until the outgoing one reports its
            exit animation complete — which makes the confirmation that an enquiry was
            delivered conditional on an animation finishing. Starve the frame loop and the
            visitor is left looking at a form frozen at "Sending..." for a message that did
            in fact send, and the obvious thing to do about that is send it again.

            This receipt is information, not decoration — the same reasoning globals.css
            gives for keeping the reading-progress bar alive under reduced motion. So it
            renders on state, and only its entrance is animated. The form gets no exit
            animation, which costs a fade nobody was looking at.
          */}
          {status === "success" ? (
            <motion.div
              initial={{ opacity: 0, y: reduced ? 0 : dist.item }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduced ? 0 : dur.base, ease: ease.out }}
              className="relative border border-hairline bg-surface p-6 sm:p-7"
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
                {/* The core gesture — a stroke drawing itself — spent once, where it lands. */}
                <motion.path
                  d="M3 12.5 L9.5 19 L21 5"
                  vectorEffect="non-scaling-stroke"
                  variants={drawVariants(reduced, 0.1)}
                  initial="hidden"
                  animate="visible"
                />
              </svg>

              <h2
                ref={successRef}
                tabIndex={-1}
                className="mt-5 font-display text-xl tracking-[-0.02em] text-ink focus-visible:outline-none"
              >
                {t("contactSection.successTitle")}
              </h2>
              <p className="mt-2.5 max-w-[52ch] text-sm leading-relaxed text-ink-muted">
                {t("contactSection.successBody")}
              </p>

              <Rule className="my-6" />

              <button
                type="button"
                onClick={reset}
                className="inline-flex h-11 cursor-pointer items-center rounded-[2px] border border-control px-5 font-mono text-xs tracking-tight text-ink transition-colors duration-200 hover:border-accent hover:text-accent"
              >
                {t("contactSection.successAgain")}
              </button>
            </motion.div>
          ) : (
            <div>
              {/* Also hidden: the selected tile already announces this, and the live
                    region below announces it again on every change. Three would be noise. */}
              <div aria-hidden="true">
                <FigureLabel n={2}>
                  {t(`contactRoute.${route}.formTitle`)}
                </FigureLabel>
              </div>

              {/* Progress. aria-hidden on the drawing — the mono text beside it carries the
                    state, so there is no third region to clobber the other two. */}
              <div className="mt-4 flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="relative h-2 w-full max-w-[10rem]"
                >
                  <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-hairline" />
                  <span className="absolute inset-x-0 top-1/2 -translate-y-1/2">
                    {/* scaleX, never width. The translate lives on the wrapper so it cannot
                          fight the transform framer writes onto this element. */}
                    <motion.span
                      className="block h-px w-full origin-left bg-accent"
                      animate={{ scaleX: done / total }}
                      transition={{
                        duration: reduced ? 0 : dur.base,
                        ease: ease.out,
                      }}
                    />
                  </span>
                  <span className="absolute left-0 top-0 h-2 w-px bg-hairline-strong" />
                  <span className="absolute right-0 top-0 h-2 w-px bg-hairline-strong" />
                </span>
                <span className="shrink-0 font-mono text-[0.68rem] uppercase tracking-[0.14em] text-ink-faint">
                  {t("contactPage.progress", { done, total })}
                </span>
              </div>

              <form
                ref={formRef}
                onSubmit={handleSubmit}
                onFocus={handleFocus}
                noValidate
                aria-busy={submitting}
                className="mt-8 space-y-6"
              >
                {/*
                  The qualifier block. mode="wait" so the old questions are gone before the
                  new ones arrive and the height change happens while nothing is visible.
                  No `layout` prop anywhere; height itself is never animated.
                */}
                <AnimatePresence mode="wait" initial={false}>
                  {fields.length > 0 && (
                    <motion.div
                      key={route}
                      // Read by handleFocus: an exiting block keeps its old topic here.
                      data-questions-for={route}
                      initial={{ opacity: 0, y: reduced ? 0 : dist.item }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: reduced ? 0 : -dist.micro }}
                      transition={{
                        duration: reduced ? 0 : dur.base,
                        ease: ease.out,
                      }}
                      className="space-y-7"
                    >
                      {fields.map((field) => (
                        <ChoiceGroup
                          key={field}
                          name={field}
                          legend={t(`contactFields.${field}.legend`)}
                          kind={isMulti(field) ? "multi" : "single"}
                          value={choices[field]}
                          onChange={(next) => handleChoice(field, next)}
                          optionalLabel={
                            ROUTE_REQUIRED[route].includes(field)
                              ? undefined
                              : t("contactPage.optional")
                          }
                          options={OPTIONS[field].map((value) => ({
                            value,
                            label: t(`contactFields.${field}.options.${value}`),
                          }))}
                          invalid={Boolean(fieldErrors[field])}
                          errorId={`${field}-error`}
                          error={fieldErrors[field]}
                          disabled={submitting}
                        />
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="name" className={LABEL}>
                      {t("contactSection.name")}
                    </label>
                    <input
                      type="text"
                      name="name"
                      id="name"
                      autoComplete="name"
                      maxLength={FIELD_LIMITS.name}
                      value={formData.name}
                      onChange={handleChange}
                      disabled={submitting}
                      aria-invalid={Boolean(fieldErrors.name) || undefined}
                      aria-describedby={
                        fieldErrors.name ? "name-error" : undefined
                      }
                      className={FIELD}
                    />
                    {fieldErrors.name && (
                      <FieldError id="name-error">{fieldErrors.name}</FieldError>
                    )}
                  </div>

                  <div>
                    <label htmlFor="email" className={LABEL}>
                      {t("contactSection.email")}
                    </label>
                    <input
                      type="email"
                      name="email"
                      id="email"
                      inputMode="email"
                      autoComplete="email"
                      maxLength={FIELD_LIMITS.email}
                      value={formData.email}
                      onChange={handleChange}
                      disabled={submitting}
                      aria-invalid={Boolean(fieldErrors.email) || undefined}
                      aria-describedby={
                        fieldErrors.email ? "email-error" : undefined
                      }
                      className={FIELD}
                    />
                    {fieldErrors.email && (
                      <FieldError id="email-error">{fieldErrors.email}</FieldError>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="message" className={LABEL}>
                    {t("contactSection.message")}
                  </label>
                  <textarea
                    name="message"
                    id="message"
                    rows={5}
                    value={formData.message}
                    onChange={handleChange}
                    disabled={submitting}
                    aria-invalid={Boolean(fieldErrors.message) || undefined}
                    aria-describedby={
                      fieldErrors.message ? "message-error" : undefined
                    }
                    className={FIELD + " resize-y"}
                  />
                  {fieldErrors.message && (
                    <FieldError id="message-error">{fieldErrors.message}</FieldError>
                  )}
                </div>

                {/*
                    Spam trap. `leave_empty` is its name, and `company` was, which the API still
                    reads — do NOT add a real field under either, or the API will mark every
                    enquiry that fills it in as possible spam. Named and labelled so no address
                    book or autofill matches it: under `company`, browsers could fill it for a
                    business owner. Positioned off-screen rather than display:none, and kept out
                    of the tab order and the accessibility tree, so no real visitor can reach it.
                  */}
                <div
                  aria-hidden="true"
                  className="absolute left-[-9999px] h-0 w-0 overflow-hidden"
                >
                  <label htmlFor="leave_empty">{t("contactSection.trapLabel")}</label>
                  <input
                    type="text"
                    name="leave_empty"
                    id="leave_empty"
                    tabIndex={-1}
                    autoComplete="off"
                    value={formData.leave_empty}
                    onChange={handleChange}
                  />
                </div>

                {/* Never disabled for incompleteness — a disabled button is unfocusable and
                      explains nothing. Only while the request is in flight, or before
                      hydration — see the `hydrated` flag above. */}
                <button
                  type={hydrated ? "submit" : "button"}
                  disabled={submitting || !hydrated}
                  className={
                    "inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-[2px] bg-accent-fill px-6 font-mono text-sm tracking-tight text-accent-on transition-colors duration-200 hover:bg-ink hover:text-canvas focus-visible:inset-ring-2 focus-visible:inset-ring-accent-on selection:bg-accent-on selection:text-accent-fill sm:w-auto " +
                    ARROW_NUDGE +
                    // Only the in-flight state is dressed as disabled. The pre-hydration
                    // window is a few frames and dimming the button through it would put a
                    // flash of dead-looking control on every page load. Sending, it dims to
                    // 80% and not 60%, so the label stays readable (6.24:1, 5.53:1 in dark).
                    (submitting ? " cursor-wait opacity-80" : "")
                  }
                >
                  {submitting
                    ? t("contactSection.sending")
                    : t("contactSection.send")}
                  {!submitting && <ArrowRight />}
                </button>

                {/*
                  GDPR wants the notice where the data is collected, not only in a
                  footer link: one line, pointing at the full policy. 14 px in the body
                  face, as on the store check: it says what happens to their details.
                */}
                <p className="text-sm leading-relaxed text-ink-muted">
                  {t.rich("contactSection.privacyNote", {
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

                {/* One live region for the submit outcome, as before. */}
                <div
                  aria-live="polite"
                  role="status"
                  className="min-h-[1.5rem]"
                >
                  {status === "error" && (
                    <motion.p
                      role="alert"
                      initial={{ opacity: 0, y: reduced ? 0 : dist.micro }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: reduced ? 0 : dur.base,
                        ease: ease.out,
                      }}
                      className="flex items-center gap-2 text-sm text-danger"
                    >
                      {error || t("contactSection.error")}
                    </motion.p>
                  )}
                </div>
              </form>
            </div>
          )}
        </div>

        <div className="hidden lg:block">
          <TitleBlock {...titleBlockProps} live={liveRows} variant="full" />
        </div>
      </div>

      {/* The phone tail: facts only. A panel restating answers three inches up the screen is
          the same mistake the hero fix in this repo's history was about. */}
      <div className="mt-12 lg:hidden">
        <TitleBlock {...titleBlockProps} variant="static" />
      </div>
    </div>
  );
}
