import { site } from "@/config/site";

/**
 * Availability tag, drawn as a drafting label: square marker, hairline box,
 * mono caps. The marker ticks rather than pulses — a slow opacity blink with
 * no movement, and it stops entirely under reduced motion. It is lit in the
 * good-news colour: being available is good news, and the redline is the pen.
 */
export function StatusPill({ label, detail }: { label: string; detail?: string }) {
  if (!site.availableForWork) return null;

  return (
    <span className="inline-flex items-center gap-2.5 border border-hairline bg-surface px-3 py-1.5 font-mono text-[0.68rem] uppercase tracking-[0.18em] text-ink-muted">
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
