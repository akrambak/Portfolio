import { Link } from "@/i18n/navigation";
import type { ReactNode } from "react";
import { Magnetic } from "@/components/motion/Magnetic";

type Variant = "solid" | "ghost";

interface CTALinkProps {
  href: string;
  children: ReactNode;
  variant?: Variant;
  external?: boolean;
  className?: string;
  /**
   * Analytics id for this button, e.g. "start_project". Rendered as `data-track`;
   * AnalyticsProvider's delegated listener turns a click into a `cta_click` event.
   */
  trackId?: string;
  /** Where on the page it sits, e.g. "hero". Defaults to the enclosing landmark. */
  trackLocation?: string;
}

/**
 * The arrow inside a button moves 2 px under the mouse. Colour alone was not enough of a
 * cue: on the light button the hover goes from navy to the ink, a change of 1.42:1. Only
 * where hover exists, so a tap never leaves it stuck. It reaches the arrow at any depth,
 * as in LabelWithArrow; the buttons hold no other icon.
 */
export const ARROW_NUDGE =
  "[&_svg]:transition-transform [&_svg]:duration-200 hover:[&_svg]:translate-x-0.5";

// At least 48 px rather than exactly: a label that wraps, as the French store check labels
// do on a phone, fits two lines in 48 px, and with a larger text setting the button grows
// instead of letting the text spill past its edges.
const BASE =
  "inline-flex min-h-12 cursor-pointer items-center justify-center gap-2.5 rounded-[2px] px-6 py-1 text-base font-medium leading-tight transition-colors duration-200 " +
  ARROW_NUDGE;

const VARIANTS: Record<Variant, string> = {
  // The fill and its label come as a pair (blueprint and white by day, pale blue and
  // the ground by night) — identical treatment everywhere. Hover inverts to ink on
  // paper, so the label changes too. Focused, a line of the label colour shows inside:
  // the ring alone, in the ink, can vanish beside a dark fill. Selected text swaps the
  // pair, since the page's highlight is the accent and vanishes into the dark fill.
  solid:
    "bg-accent-fill text-accent-on hover:bg-ink hover:text-canvas focus-visible:inset-ring-2 focus-visible:inset-ring-accent-on selection:bg-accent-on selection:text-accent-fill",
  // The control edge (3.82:1 on the paper), like every field and chip.
  ghost: "border border-control text-ink hover:border-accent hover:text-accent",
};

/**
 * A drafted control: square corners, the control edge or the accent fill, a colour
 * hover and an arrow that moves. The magnetic lean lives on a wrapper so the button never changes
 * size and nothing around it reflows.
 */
export function CTALink({
  href,
  children,
  variant = "solid",
  external = false,
  className = "",
  trackId,
  trackLocation,
}: CTALinkProps) {
  const classes = `${BASE} ${VARIANTS[variant]} ${className}`;
  const tracking = {
    ...(trackId ? { "data-track": trackId } : {}),
    ...(trackLocation ? { "data-track-location": trackLocation } : {}),
  };

  // A target on the same page gets a plain anchor, as the header's check button does: the
  // browser then moves the keyboard's starting point to the target, so the next Tab lands
  // in the form. Through Link, Next scrolls there but tries to focus the target, which a
  // plain block refuses, and the keyboard stayed on the button, screens above the form.
  // InPageLinkHistory, in the layout, keeps Back working after such a jump.
  const content = external ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={classes} {...tracking}>
      {children}
    </a>
  ) : href.startsWith("#") ? (
    <a href={href} className={classes} {...tracking}>
      {children}
    </a>
  ) : (
    <Link href={href} className={classes} {...tracking}>
      {children}
    </Link>
  );

  return <Magnetic>{content}</Magnetic>;
}

/**
 * A button label with its arrow after the last word, never on a line of its own, for a
 * label that may take two lines. As a flex item beside such a label, the arrow sat at the
 * button's edge, up to 200 px from the text. Two lines are balanced and centred.
 */
export function LabelWithArrow({ label }: { label: string }) {
  const cut = label.lastIndexOf(" ") + 1;
  return (
    <span className="text-balance text-center">
      {label.slice(0, cut)}
      <span className="whitespace-nowrap">
        {label.slice(cut)}
        <ArrowRight className="ml-2 inline-block align-middle" />
      </span>
    </span>
  );
}

/**
 * A way on that is not the page's ask: a text link with the arrow, underlined in the
 * control colour like every text link. Pages that end on the store check use it for the
 * other way on, so that it does not compete with the form's button.
 */
export function QuietLink({
  href,
  children,
  trackId,
  trackLocation,
}: {
  href: string;
  children: ReactNode;
  trackId?: string;
  trackLocation?: string;
}) {
  return (
    <Link
      href={href}
      {...(trackId ? { "data-track": trackId } : {})}
      {...(trackLocation ? { "data-track-location": trackLocation } : {})}
      className={
        "inline-flex min-h-11 items-center gap-2 text-base text-accent underline decoration-control underline-offset-4 transition-colors duration-200 hover:text-ink " +
        ARROW_NUDGE
      }
    >
      {children}
      <ArrowRight className="shrink-0" />
    </Link>
  );
}

export function ArrowRight({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="square"
      className={"h-4 w-4 " + className}
    >
      <path d="M2 8h11M9.5 4.5L13 8l-3.5 3.5" />
    </svg>
  );
}
