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

const BASE =
  "inline-flex h-12 cursor-pointer items-center justify-center gap-2.5 rounded-[2px] px-6 font-mono text-sm tracking-tight transition-colors duration-200";

const VARIANTS: Record<Variant, string> = {
  // Blueprint fill, white foreground: 10.1:1 — identical treatment everywhere. Hover
  // inverts to ink on paper, so the label changes too: in the night theme the ink is
  // nearly white, and a white label on it disappeared under the pointer.
  solid: "bg-accent-fill text-accent-on hover:bg-ink hover:text-canvas",
  ghost: "border border-hairline-strong text-ink hover:border-accent hover:text-accent",
};

/**
 * A drafted control: square corners, hairline or solid ink, colour-only
 * hover. The magnetic lean lives on a wrapper so the button never changes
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

  const content = external ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={classes} {...tracking}>
      {children}
    </a>
  ) : (
    <Link href={href} className={classes} {...tracking}>
      {children}
    </Link>
  );

  return <Magnetic>{content}</Magnetic>;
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
