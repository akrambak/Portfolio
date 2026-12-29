import { NextResponse } from "next/server";

import { MailNotConfiguredError, sendContactMail } from "@/lib/mail";
import { sendMetaLead } from "@/lib/metaCapi";
import { leadValue } from "@/lib/analytics/leadValue";
import { CONSENT_COOKIE, parseConsent } from "@/lib/consent";
import {
  EN_FIELD_LABELS,
  EN_LABELS,
  CONTROL_CHARS_KEEP_BREAKS,
  EN_ROUTE_LABELS,
  FALLBACK_ROUTE,
  FIELD_LIMITS,
  MAX_PROJECT_TYPES,
  OPTIONS,
  ROUTE_FIELDS,
  isRoute,
  storeDomain,
  type ChoiceField,
  type EnquiryRoute,
} from "@/lib/enquiry";

/**
 * POST /api/contact — delivers a contact-form submission to the inbox.
 *
 * This route used to log the submission and return 200, so the form reported
 * "Message sent" for enquiries that were never sent anywhere. A 200 here now
 * means the MTA accepted the message; every other outcome is an explicit error
 * the client renders.
 *
 * Failures answer with a stable `code` rather than a message: the client owns the
 * wording (it is translated), and an SMTP error string has no business reaching a
 * visitor. The real cause goes to the pm2 log — `npm run pm2:logs`.
 */

// Nodemailer opens a TCP socket, which the edge runtime cannot do. Next already
// defaults to node for route handlers; stating it means a future default change
// cannot silently break delivery.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type ErrorCode = "invalid" | "rate_limited" | "unavailable" | "send_failed";

/** Per field, shared with the forms: see FIELD_LIMITS. */
const LIMITS = FIELD_LIMITS;

/** Anything past this is not a contact form submission. Enforced while reading. */
const MAX_BODY_BYTES = 20_000;

/**
 * Read the body, giving up as soon as it exceeds `limit`.
 *
 * `request.text()` buffers the whole body before it returns, so a size check on the
 * result has already paid the memory it was meant to refuse — and App Router route
 * handlers get no body limit from Next by default. Reading the stream instead drops
 * an oversized request one chunk past the limit, on the only unauthenticated POST
 * this app exposes. A `content-length` check would not do: it is absent on a chunked
 * request, and is a claim by the sender rather than a measurement either way.
 *
 * Returns null if the limit is passed, so the caller answers 413 rather than
 * treating a truncated prefix as the submission.
 */
async function readBounded(request: Request, limit: number): Promise<string | null> {
  if (!request.body) return "";

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;

  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;

      size += value.byteLength;
      if (size > limit) return null;
      chunks.push(value);
    }
  } finally {
    // Releases the socket on the oversized path, where the stream is still open.
    await reader.cancel().catch(() => {});
  }

  return Buffer.concat(chunks).toString("utf8");
}

const RATE_LIMIT = { max: 5, windowMs: 10 * 60_000 } as const;

/**
 * Sliding-window counters, per IP, in process memory.
 *
 * PM2 runs this app as a single fork — `exec_mode: "fork"`, `instances: 1` in
 * ecosystem.config.js — so one in-process map really is authoritative. Move this
 * to a shared store the day the app is clustered, or the limit becomes per worker.
 */
const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const cutoff = now - RATE_LIMIT.windowMs;

  // Opportunistic prune: without it, every IP that ever posted stays resident.
  for (const [key, times] of hits) {
    const live = times.filter((time) => time > cutoff);
    if (live.length === 0) hits.delete(key);
    else hits.set(key, live);
  }

  const recent = hits.get(ip) ?? [];
  if (recent.length >= RATE_LIMIT.max) return true;

  hits.set(ip, [...recent, now]);
  return false;
}

/**
 * Apache is the only thing that can reach 127.0.0.1:3100 (the standalone server
 * binds loopback), and mod_proxy *appends* the peer it saw to X-Forwarded-For.
 * So the LAST entry is the address Apache observed; the earlier ones are whatever
 * the client chose to claim. Taking the first would let anyone rotate a header
 * value and walk straight through the rate limit.
 */
function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const hops = forwarded.split(",").map((hop) => hop.trim()).filter(Boolean);
    if (hops.length > 0) return hops[hops.length - 1];
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

// Control characters. A message body keeps its line breaks and tabs: see
// CONTROL_CHARS_KEEP_BREAKS in src/lib/enquiry.ts, shared with the contact form.
const CONTROL_CHARS = /[\u0000-\u001f\u007f]/g;

/**
 * Coerce one field, or return null if it is unusable.
 *
 * `singleLine` fields end up in mail headers, so their line breaks and control
 * characters are removed rather than trimmed — a bare CR/LF there is a header
 * injection. Nodemailer encodes headers too; this is the belt to that's braces.
 */
function field(value: unknown, max: number, singleLine: boolean): string | null {
  if (typeof value !== "string") return null;

  const cleaned = singleLine
    ? value.replace(/[\r\n]+/g, " ").replace(CONTROL_CHARS, "")
    : value.replace(/\r\n/g, "\n").replace(CONTROL_CHARS_KEEP_BREAKS, "");

  const trimmed = cleaned.trim();
  if (trimmed.length === 0 || trimmed.length > max) return null;
  return trimmed;
}

/**
 * One multiple-choice answer, or "" if it is absent or not on the list.
 *
 * Deliberately NOT routed through `field()`: that only checks length and control
 * characters, so it would happily pass arbitrary visitor prose under a spec-field
 * label. Membership in a closed list is a strictly stronger guarantee — the value
 * is not merely sanitised, it is one of a handful of known ASCII slugs, so it
 * cannot carry CR/LF into a header and cannot be length-abused.
 */
function choice(value: unknown, allowed: readonly string[]): string {
  return typeof value === "string" && allowed.includes(value) ? value : "";
}

/** The same, for the one multi-select. Unknown entries are dropped, never fatal. */
function choices(value: unknown, allowed: readonly string[], max: number): string[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  for (const entry of value) {
    if (typeof entry === "string" && allowed.includes(entry)) seen.add(entry);
  }
  return [...seen].slice(0, max);
}

// Deliberately loose. Address syntax is not worth policing beyond "could plausibly
// be delivered" — the real check is whether the reply bounces.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * The free store check asks two questions, so the name and message that every other
 * route requires are written here rather than demanded from the visitor.
 *
 * Null when there is no store at all: the one thing a check cannot start without. The
 * address is cleaned but never judged, because "ma boutique dupont" is a poor address
 * and still a real lead, and the reply can ask. It is not fetched either: an address
 * typed by a stranger is not something this server should go and visit.
 */
function storeCheck(payload: Record<string, unknown>) {
  const store = field(payload.store, LIMITS.store, true);
  if (!store) return null;

  const language = payload.locale === "fr" ? "French" : "English";
  const page = field(payload.page, LIMITS.page, true);
  const details: Array<readonly [string, string]> = [
    ["Store", store],
    ["Language", language],
  ];
  if (page?.startsWith("/")) details.push(["Sent from", page]);

  return {
    name: field(storeDomain(store), LIMITS.name, true) ?? store.slice(0, LIMITS.name),
    message:
      `Free store check requested for ${store}.\n` +
      `The site promised an answer within one working day, in ${language}.`,
    details,
  };
}

function fail(code: ErrorCode, status: number, headers?: HeadersInit) {
  return NextResponse.json({ code }, { status, headers });
}

/**
 * The forms' hidden trap field. `company` is its former name, still sent by a page that
 * was opened before the rename.
 */
const TRAP_FIELDS = ["leave_empty", "company"] as const;

function trapFilled(payload: Record<string, unknown>): boolean {
  return TRAP_FIELDS.some((key) => {
    const value = payload[key];
    return typeof value === "string" && value.trim().length > 0;
  });
}

/**
 * Marked messages mailed in any 24 hours, whatever the number of senders: a bot that
 * fills every field from many addresses would otherwise fill the inbox. Past it, a marked
 * message is dropped with its e-mail written to the log, so a person among them can still
 * be answered. Marked messages spend no visitor's per-IP allowance, and a send that fails
 * gives its slot back. Held in memory like the per-IP limit, so it would count per worker
 * if the app were clustered, and every restart (each deploy) starts it again from zero.
 */
const TRAPPED_LIMIT = { max: 5, windowMs: 24 * 60 * 60_000 } as const;
let trappedTimes: number[] = [];

/** Takes one of the marked-message slots: its time, or null when none is left. */
function takeTrappedSlot(): number | null {
  const now = Date.now();
  trappedTimes = trappedTimes.filter((time) => time > now - TRAPPED_LIMIT.windowMs);
  if (trappedTimes.length >= TRAPPED_LIMIT.max) return null;
  trappedTimes.push(now);
  return now;
}

/** Gives a slot back when its message could not be sent after all. */
function returnTrappedSlot(slot: number) {
  const index = trappedTimes.lastIndexOf(slot);
  if (index !== -1) trappedTimes.splice(index, 1);
}

/** A filled trap on a payload that is not mailed: a 200 all the same. */
function discardTrapped(ip: string, why: "invalid" | "daily cap", email: string | null) {
  console.warn(`[contact] trapped payload from ${ip} dropped (${why})${email ? `: ${email}` : ""}`);
  return NextResponse.json({ ok: true }, { status: 200 });
}

/**
 * The subject the visitor no longer types.
 *
 * Composed from validated slugs and always English: the inbox is the site owner's
 * and should not change language with a visitor's locale cookie. It also means the
 * one field that lands in an SMTP header is no longer visitor-authored at all.
 */
function deriveSubject(route: EnquiryRoute, answers: Record<ChoiceField, string[] | string>) {
  const parts: string[] = [];

  for (const name of ROUTE_FIELDS[route]) {
    const value = answers[name];
    if (Array.isArray(value)) {
      if (value.length === 0) continue;
      const head = EN_LABELS[name][value[0]];
      parts.push(value.length > 1 ? `${head} +${value.length - 1}` : head);
    } else if (value) {
      parts.push(EN_LABELS[name][value]);
    }
  }

  const head = EN_ROUTE_LABELS[route];
  return parts.length > 0 ? `${head} — ${parts.join(" · ")}` : head;
}

export async function POST(request: Request) {
  const ip = clientIp(request);

  let raw: string | null;
  try {
    raw = await readBounded(request, MAX_BODY_BYTES);
  } catch {
    return fail("invalid", 400);
  }

  if (raw === null) return fail("invalid", 413);

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return fail("invalid", 400);
  }

  if (typeof body !== "object" || body === null) return fail("invalid", 400);
  const payload = body as Record<string, unknown>;

  /*
   * The hidden trap field: no person sees it, so a filled one usually means a bot. But a
   * browser's autofill or an add-on can fill it too, and the enquiry used to vanish then,
   * with the visitor told it was sent. Now a filled trap only changes the handling: what
   * would fail validation anyway is dropped with a 200, as before, so the bot books it
   * as a success and moves on; the rest is delivered with a marker in its subject, up to
   * a daily cap, and kept out of the ad conversions.
   */
  const trapped = trapFilled(payload);
  // Logged first, whatever happens next, so one search of the log counts every one.
  if (trapped) console.warn(`[contact] honeypot tripped from ${ip}`);

  /*
   * The qualifiers are additive and can never reject a submission.
   *
   * An unrecognised route falls back rather than 400ing, and an unknown choice value
   * is dropped rather than rejected, so a browser holding a bundle from before this
   * change keeps delivering. This is the file that silently discarded every enquiry
   * until 575a390 — it does not get a second way to lose one. An enquiry filed under
   * the wrong heading is recoverable; an enquiry that 400s is gone.
   */
  const route: EnquiryRoute = isRoute(payload.route) ? payload.route : FALLBACK_ROUTE;
  const check = route === "check" ? storeCheck(payload) : null;

  const name = check ? check.name : field(payload.name, LIMITS.name, true);
  const email = field(payload.email, LIMITS.email, true);
  const message = check ? check.message : field(payload.message, LIMITS.message, false);

  if (!name || !email || !message || !EMAIL.test(email)) {
    return trapped ? discardTrapped(ip, "invalid", email) : fail("invalid", 400);
  }

  const answers: Record<ChoiceField, string[] | string> = {
    projectType: choices(payload.projectType, OPTIONS.projectType, MAX_PROJECT_TYPES),
    budget: choice(payload.budget, OPTIONS.budget),
    timeline: choice(payload.timeline, OPTIONS.timeline),
    engagement: choice(payload.engagement, OPTIONS.engagement),
    heardVia: choice(payload.heardVia, OPTIONS.heardVia),
  };

  const qualifiers: Array<readonly [string, string]> = [
    ["Route", EN_ROUTE_LABELS[route]],
    ...(check?.details ?? []),
  ];
  for (const name_ of ROUTE_FIELDS[route]) {
    const value = answers[name_];
    const text = Array.isArray(value)
      ? value.map((entry) => EN_LABELS[name_][entry]).join(", ")
      : value
        ? EN_LABELS[name_][value]
        : "";
    if (text) qualifiers.push([EN_FIELD_LABELS[name_], text] as const);
  }
  if (trapped) {
    qualifiers.unshift([
      "Possible spam",
      "The hidden trap field was filled: by a bot, or by the visitor's browser or an add-on. Read it before you reply.",
    ]);
  }

  // A legacy payload still carries its own subject; it wins, so a stale bundle is
  // never silently relabelled. Either way the string goes through field() — the
  // header-injection defence stays on the path unconditionally rather than resting
  // on an argument about the allow-list.
  const subject =
    field(payload.subject, LIMITS.subject, true) ??
    field(
      check ? `${EN_ROUTE_LABELS.check} — ${check.name}` : deriveSubject(route, answers),
      LIMITS.subject,
      true,
    );

  if (!subject) return trapped ? discardTrapped(ip, "invalid", email) : fail("invalid", 400);

  // Rate limit only after the payload proves well-formed, so a visitor who fumbles
  // the form a few times does not burn their allowance. A marked message has its own
  // daily cap instead, so a bot spends no visitor's allowance.
  let slot: number | null = null;
  if (trapped) {
    slot = takeTrappedSlot();
    if (slot === null) return discardTrapped(ip, "daily cap", email);
  } else if (rateLimited(ip)) {
    console.warn(`[contact] rate limited ${ip}`);
    return fail("rate_limited", 429, {
      "Retry-After": String(Math.ceil(RATE_LIMIT.windowMs / 1000)),
    });
  }

  try {
    await sendContactMail({
      name,
      email,
      subject: trapped ? `[Possible spam] ${subject}` : subject,
      message,
      route,
      qualifiers,
      ip,
    });
  } catch (error) {
    if (slot !== null) returnTrappedSlot(slot);
    if (error instanceof MailNotConfiguredError) {
      // Misconfiguration, not a transient fault — say so loudly in the log.
      console.error(`[contact] mail is not configured: ${error.message}`);
      return fail("unavailable", 503);
    }
    console.error("[contact] send failed:", error);
    return fail("send_failed", 502);
  }

  console.log(
    `[contact] delivered ${route} enquiry from ${email} (${ip})${trapped ? ", marked as possible spam" : ""}`,
  );

  /*
   * The ad platforms hear about the lead only after the mail is out, and never on the
   * response path: not awaited, errors logged and swallowed. A slow or failing Graph
   * API must not be able to delay, or worse fail, an enquiry that was delivered —
   * this route has lost enquiries before (575a390) and does not get a new way to.
   * The long-lived PM2 process lets the promise finish after the response is sent.
   *
   * Only with marketing consent, read from the consent cookie on this request — the
   * same cookie the banner writes, so there is no second claim to trust. Never for an
   * enquiry marked as possible spam: a bot must not count as a conversion.
   */
  const consentRaw = request.headers
    .get("cookie")
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${CONSENT_COOKIE}=`))
    ?.slice(CONSENT_COOKIE.length + 1);
  if (!trapped && parseConsent(consentRaw)?.marketing) {
    const budget = typeof answers.budget === "string" ? answers.budget : undefined;
    void sendMetaLead({
      eventId: payload.event_id,
      email,
      ip,
      userAgent: request.headers.get("user-agent"),
      cookies: request.headers.get("cookie"),
      referer: request.headers.get("referer"),
      value: leadValue(route, budget),
      route,
    }).catch((error) => console.warn("[contact] Meta CAPI:", error instanceof Error ? error.message : error));
  }

  return NextResponse.json({ ok: true }, { status: 200 });
}
