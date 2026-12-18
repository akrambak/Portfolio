"use client";

import { useEffect } from "react";

import { outreachAllowed } from "@/lib/analytics/events";
import { CONSENT_CHANGE_EVENT, type ConsentState } from "@/lib/consent";

/**
 * Client half of a lead report. Beacons the engagement the server render cannot see:
 * `report_view` once the page is actually in a browser (a mail scanner that fetched the
 * link runs no JS and never fires this — which is exactly what makes a view a stronger
 * signal than the raw click), then `report_engaged` once the reader has spent real time
 * on it. The quote button beacons `quote_request` before handing off to the mail client.
 *
 * All of it waits for analytics consent, as the cookie banner promises: until the reader
 * accepts, only the server's record of the arrival exists. Accepting on this page starts
 * the beacons there and then, and /px/e, which checks the consent cookie again, sets the
 * `lid` cookie that links the rest of the visit.
 *
 * Every beacon posts to /px/e, which reads the lead from the `lid` cookie or, on the
 * first hit before the cookie exists, from the body. Fire-and-forget: a failed beacon
 * must never get in the reader's way.
 */
function beacon(type: string, lead: string, meta?: Record<string, unknown>) {
  if (!outreachAllowed()) return;
  try {
    fetch("/px/e", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, lead, path: "/r/report", meta }),
      keepalive: true,
      credentials: "same-origin",
    }).catch(() => {});
  } catch {
    // Older browsers without fetch keepalive — the view is simply not recorded.
  }
}

export function ReportBeacon({ lead, token }: { lead: string; token?: string }) {
  useEffect(() => {
    let started = false;
    let engaged = false;
    let timer: number | undefined;

    const markEngaged = () => {
      if (engaged) return;
      engaged = true;
      beacon("report_engaged", lead);
      window.removeEventListener("scroll", onScroll);
    };
    const onScroll = () => {
      const scrolled = window.scrollY + window.innerHeight;
      if (scrolled > document.body.scrollHeight * 0.5) markEngaged();
    };
    const start = () => {
      if (started) return;
      started = true;
      window.removeEventListener(CONSENT_CHANGE_EVENT, onConsent);
      beacon("report_view", lead, token ? { e: token } : undefined);
      timer = window.setTimeout(markEngaged, 20_000);
      window.addEventListener("scroll", onScroll, { passive: true });
    };
    const onConsent = (event: Event) => {
      if ((event as CustomEvent<ConsentState>).detail?.analytics) start();
    };

    if (outreachAllowed()) start();
    else window.addEventListener(CONSENT_CHANGE_EVENT, onConsent);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener(CONSENT_CHANGE_EVENT, onConsent);
    };
  }, [lead, token]);

  return null;
}

export function QuoteButton({
  lead,
  mailto,
  label,
  className,
}: {
  lead: string;
  mailto: string;
  label: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      className={className}
      data-track="request_quote"
      onClick={() => {
        beacon("quote_request", lead);
        window.location.href = mailto;
      }}
    >
      {label}
    </button>
  );
}
