import { site } from "@/config/site";

/**
 * Availability tag, drawn as a drafting label: square marker, hairline box,
 * mono caps. The marker ticks rather than pulses — a slow opacity blink with
 * no movement, and it stops entirely under reduced motion. It is lit in the
 * good-news colour: being available is good news, and the redline is the pen.
 *
 * Its capitals are spaced 0.1em, not the 0.16em of the other labels (EYEBROW): at 12 px
 * the wider spacing made the French label wrap onto two lines on 360 px phones, pushing
 * the hero's form 16 px down. It fits on one line from 351 px.
 */
export function StatusPill({ label, detail }: { label: string; detail?: string }) {
  if (!site.availableForWork) return null;

  return (
    <span className="inline-flex items-center gap-2.5 border border-hairline bg-surface px-3 py-1.5 font-mono text-xs uppercase tracking-[0.1em] text-ink-muted">
      <span
        aria-hidden="true"
        className="animate-tick h-1.5 w-1.5 shrink-0 bg-ok motion-reduce:animate-none"
      />
      <span>
        {label}
        {/* Dropped on a phone, where it would wrap onto a line of its own. */}
        {detail && <span className="hidden sm:inline"> · {detail}</span>}
      </span>
    </span>
  );
}
