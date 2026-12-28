"use client";

import { motion, useInView, useReducedMotion } from "framer-motion";
import { useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { flushSync } from "react-dom";
import { VIEWPORT, dist, dur, ease, staggerParent } from "@/lib/motion";

type Tag =
  | "div" | "section" | "article" | "header"
  | "ul" | "ol" | "li"
  | "dl" | "dt" | "dd"
  | "p" | "span";

/*
 * Sent visible. The server renders every block finished, so a visitor whose script is
 * slow, blocked or broken still gets the whole page: the base state is the finished
 * state, as globals.css says of its own motion. These blocks used to arrive at opacity 0
 * and wait for the script, every section header and the closing form among them.
 *
 * Once the script runs, a block that is wholly below the screen one frame after it
 * mounts is hidden, out of sight, and enters as it is scrolled to. A block on screen or
 * above it then is left as it is. With reduced motion nothing is hidden at all.
 */
function useEntrance() {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const [below, setBelow] = useState(false);
  const inView = useInView(ref, VIEWPORT);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    // A frame later, not now: the scroll a navigation makes comes after this effect. Next
    // scrolls a new page to its top or its anchor once the page has mounted, and on Back
    // the browser restores the scroll only after the page is back. flushSync renders the
    // decision at once instead of in a later task, so the hide lands within a frame of the
    // measurement, before a fast scroll can bring the block into view.
    const frame = requestAnimationFrame(() => {
      if (element.getBoundingClientRect().top >= window.innerHeight) {
        flushSync(() => setBelow(true));
      }
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  const state: "hidden" | "visible" = below && !inView && !reduced ? "hidden" : "visible";
  // `as` picks one of twelve element types, so the ref is handed over untyped: it is only
  // ever read as an HTMLElement.
  return { ref: ref as RefObject<never>, reduced, state };
}

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Travel distance in px. Defaults to the 12px section value. */
  distance?: number;
  delay?: number;
  as?: Tag;
}

/** One element settling into place as it enters the viewport. */
export function Reveal({
  children,
  className,
  distance = dist.section,
  delay = 0,
  as = "div",
}: RevealProps) {
  const { ref, reduced, state } = useEntrance();
  const Component = motion[as];

  return (
    <Component
      ref={ref}
      className={className}
      initial={false}
      animate={state}
      variants={{
        // Instant: a block is only ever hidden while it is off the screen.
        hidden: { opacity: 0, y: reduced ? 0 : distance, transition: { duration: 0 } },
        visible: {
          opacity: 1,
          y: 0,
          transition: {
            duration: reduced ? 0 : dur.enter,
            ease: ease.out,
            delay: reduced ? 0 : delay,
          },
        },
      }}
    >
      {children}
    </Component>
  );
}

interface GroupProps {
  children: ReactNode;
  className?: string;
  stagger?: number;
  as?: Tag;
}

/** Parent that walks its RevealItem children in one at a time. */
export function RevealGroup({ children, className, stagger, as = "div" }: GroupProps) {
  const { ref, reduced, state } = useEntrance();
  const Component = motion[as];

  return (
    <Component
      ref={ref}
      className={className}
      initial={false}
      animate={state}
      variants={staggerParent(reduced, stagger)}
    >
      {children}
    </Component>
  );
}

interface ItemProps {
  children: ReactNode;
  className?: string;
  distance?: number;
  as?: Tag;
}

/** Follows its RevealGroup: shown, hidden and walked in with it. */
export function RevealItem({
  children,
  className,
  distance = dist.item,
  as = "div",
}: ItemProps) {
  const reduced = useReducedMotion();
  const Component = motion[as];

  return (
    <Component
      className={className}
      variants={{
        hidden: { opacity: 0, y: reduced ? 0 : distance, transition: { duration: 0 } },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: reduced ? 0 : dur.enter, ease: ease.out },
        },
      }}
    >
      {children}
    </Component>
  );
}
