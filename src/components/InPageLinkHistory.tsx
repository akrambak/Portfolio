"use client";

import { useEffect } from "react";

/**
 * Links to a spot on the same page (the skip link, the header's check button, the button
 * after the steps) are plain anchors: the browser scrolls there and the next Tab starts
 * from there. But the history entry the browser adds for that jump has no state, and Next
 * ignores such an entry on Back: after the jump and a link to another page, Back changed
 * the address and left that other page on screen. Once the browser has jumped, the new
 * entry gets the state of the one it came from: same page, same state. Next's own links
 * make their own entries, and a click they handled is marked as such, so it is left alone.
 */
export function InPageLinkHistory() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (!(link instanceof HTMLAnchorElement) || link.hasAttribute("download")) return;
      if (link.target && link.target !== "_self") return;
      const to = new URL(link.href);
      const here = window.location;
      if (!to.hash || to.origin !== here.origin || to.pathname !== here.pathname) return;
      if (to.search !== here.search) return;

      const before = window.history.state;
      const target = to.href;
      // Only the jump's own entry is written: the address must already be the link's.
      // Chromium and Safari jump while the click is handled, before the timer runs. Where
      // the jump is a task of its own (Firefox ESR, by its source code), the timer comes
      // too early and the hash change settles it instead.
      const settle = () => {
        window.removeEventListener("hashchange", settle);
        if (window.location.href === target && window.history.state === null) {
          window.history.replaceState(before, "", target);
        }
      };
      window.addEventListener("hashchange", settle);
      window.setTimeout(() => {
        if (window.location.href === target) settle();
      });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}
