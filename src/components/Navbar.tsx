"use client";

import { Link } from "@/i18n/navigation";
import { usePathname } from "@/i18n/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "framer-motion";
import { useTranslations } from "next-intl";
import LanguageSwitcher from "./LanguageSwitcher";
import { ThemeToggle } from "./ThemeToggle";
import { dur, ease } from "@/lib/motion";

const NAV_LINKS = [
  { href: "/services", key: "services" },
  { href: "/work", key: "work" },
  { href: "/blog", key: "writing" },
  { href: "/about", key: "about" },
  { href: "/contact", key: "contact" },
] as const;

/**
 * Pages whose store check sits in an element anchored `check`, besides /services and the
 * service pages (matched below by prefix): the home page (its hero's form; the closing one
 * is `check-end`), the reviews page and the about page. Here the header button is a bare
 * `#check`, or `#check-end` when that form is nearer, so a page listed without either
 * anchor gets a button that goes nowhere.
 */
const PAGES_WITH_FORM = ["/", "/work", "/about"];

/**
 * The store check forms' anchors, in page order. Only the home page has both: `check-end`
 * is its CLOSING_FORM (src/app/[locale]/page.tsx), so rename the two together.
 */
const FORM_ANCHORS = ["check", "check-end"] as const;

/**
 * The form nearest the middle of the screen. On the home page the button used to lead to
 * the hero's form from anywhere, so a visitor one swipe from the closing form was sent
 * all the way back up.
 */
function useNearestForm(active: boolean, pathname: string): string {
  const [nearest, setNearest] = useState<string>(FORM_ANCHORS[0]);

  useEffect(() => {
    if (!active) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const middle = window.innerHeight / 2;
      let best: string = FORM_ANCHORS[0];
      let bestDistance = Infinity;
      for (const id of FORM_ANCHORS) {
        const box = document.getElementById(id)?.getBoundingClientRect();
        if (!box) continue;
        const distance = Math.max(box.top - middle, middle - box.bottom, 0);
        if (distance < bestDistance) {
          best = id;
          bestDistance = distance;
        }
      }
      setNearest(best);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [active, pathname]);

  return nearest;
}

/**
 * The store check button, in view on every page. The pages that carry the form (the home
 * page, the service pages, the reviews page and the about page) scroll to the one on the
 * page instead of taking the visitor away from what they were reading, and on the home
 * page to whichever of its two forms is nearer.
 */
function CheckButton({
  pathname,
  label,
  onClick,
}: {
  pathname: string;
  label: string;
  onClick: () => void;
}) {
  const here = PAGES_WITH_FORM.includes(pathname) || pathname.startsWith("/services");
  const nearest = useNearestForm(here, pathname);

  // The form may already be on screen: it follows the reader down a service page. Jumping
  // to its anchor would then throw them back to the top, so put the cursor in it instead.
  // A jump never does: at the end of a long scroll, a phone's keyboard would open.
  const focusIfVisible = (event: React.MouseEvent) => {
    const field = document.querySelector<HTMLInputElement>(`#${nearest} input`);
    const box = field?.getBoundingClientRect();
    if (!field || !box || box.top < 48 || box.bottom > window.innerHeight) return;
    event.preventDefault();
    field.focus({ preventScroll: true });
  };

  const props = {
    // Left out between md and lg, where the links and the two switches fill the bar. On a
    // phone the button stays 36 px tall, but what a finger can press is the full 48 px of
    // the bar (the ::after). Its label is 14 px in the body face at every width, like the
    // links beside it: it was 12 to 13 px in the mono, which is wider, so the body face
    // fits the same bar.
    className:
      "relative inline-flex h-9 items-center justify-center whitespace-nowrap rounded-[2px] bg-accent-fill px-3 text-sm font-medium text-accent-on transition-colors duration-200 after:absolute after:inset-x-0 after:-inset-y-1.5 hover:bg-ink hover:text-canvas focus-visible:inset-ring-2 focus-visible:inset-ring-accent-on selection:bg-accent-on selection:text-accent-fill md:hidden lg:inline-flex lg:h-8 lg:px-3.5 lg:after:hidden",
    "data-track": "go_to_check",
    "data-track-location": "nav",
  };

  return here ? (
    <a
      href={`#${nearest}`}
      onClick={(event) => {
        onClick();
        focusIfVisible(event);
      }}
      {...props}
    >
      {label}
    </a>
  ) : (
    <Link href="/#check" onClick={onClick} {...props}>
      {label}
    </Link>
  );
}

export default function Navbar() {
  const t = useTranslations();
  const pathname = usePathname();
  const reduced = useReducedMotion();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const toggleRef = useRef<HTMLButtonElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);

  const { scrollY } = useScroll();

  // Flips a boolean at a threshold rather than setting state per frame.
  useMotionValueEvent(scrollY, "change", (value) => {
    const next = value > 8;
    setScrolled((current) => (current === next ? current : next));
  });

  const isActive = useCallback(
    (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href)),
    [pathname],
  );

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  // While the sheet is open: lock scroll, close on Escape, move focus in and
  // hand it back to the toggle on close.
  useEffect(() => {
    if (!menuOpen) return;

    const previousOverflow = document.body.style.overflow;
    const toggle = toggleRef.current;
    document.body.style.overflow = "hidden";
    firstLinkRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      toggle?.focus();
    };
  }, [menuOpen]);

  return (
    <>
      {/*
        A thin bar of constant height, 95% paper everywhere. It used to drop to 65%
        where blur is supported, and then whatever passed under it bled through: in
        the dark theme the form's pale button turned half the header blue and the
        header button lost its edge. At 95% anything passing under shows at 1.09:1
        at most. The blur stays, for the little that still shows.

        Height never animates. Only background, border and shadow respond to
        scroll, so this is paint-only and cannot reflow the page. The blurred
        area is 48px tall, which is why this is cheap where a full-viewport
        blur was not.
      */}
      <header
        className={
          "fixed inset-x-0 top-0 z-50 h-12 border-b transition-[background-color,border-color] duration-300 ease-out " +
          "bg-canvas/95 " +
          "backdrop-blur-xl backdrop-saturate-[1.8] " +
          // Hairline only. A hardcoded drop shadow would be invisible on the
          // cyanotype ground, and the border already does the separating.
          (scrolled ? "border-hairline" : "border-transparent")
        }
      >
        <nav
          aria-label={t("navigation.main")}
          className="mx-auto flex h-full max-w-6xl items-center justify-between gap-4 px-5 sm:px-8 md:grid md:grid-cols-[auto_1fr_auto]"
        >
          <Link href="/" className="group flex shrink-0 items-center gap-2">
            {/* Drafted monogram — the mark, generated rather than drawn. Under the pointer
                it inks in; it used to turn red, and the redline is the pen, never a hover. */}
            <span
              aria-hidden="true"
              className="flex h-[22px] w-[22px] items-center justify-center border border-accent font-mono text-[0.62rem] leading-none text-accent transition-colors duration-200 group-hover:bg-accent group-hover:text-canvas"
            >
              A
            </span>
            <span className="sr-only text-[0.8rem] font-medium tracking-tight text-ink min-[360px]:not-sr-only">
              akram
              <span className="hidden text-ink-faint sm:inline"> bakhouche</span>
            </span>
          </Link>

          {/* Centre column: Apple puts the links dead centre, not beside the mark. */}
          <div className="hidden items-center justify-center gap-6 md:flex lg:gap-8">
            {NAV_LINKS.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  data-track={`nav_${link.key}`}
                  aria-current={active ? "page" : undefined}
                  className={
                    "relative py-2 text-sm tracking-tight transition-colors duration-200 " +
                    (active ? "text-ink" : "text-ink-muted hover:text-ink")
                  }
                >
                  {t(`navigation.${link.key}`)}
                  {active && (
                    <motion.span
                      layoutId="nav-active"
                      aria-hidden="true"
                      // A border, not a background: Windows contrast themes repaint
                      // backgrounds in the page colour, which hid the current page.
                      className="absolute inset-x-0 -bottom-px border-b-2 border-accent-2"
                      transition={
                        reduced
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 380, damping: 32 }
                      }
                    />
                  )}
                </Link>
              );
            })}
          </div>

          <div className="flex items-center justify-end gap-2">
            <div className="hidden sm:block">
              <LanguageSwitcher />
            </div>
            <div className="hidden sm:block">
              <ThemeToggle />
            </div>
            <CheckButton
              pathname={pathname}
              label={t("navigation.check")}
              onClick={() => setMenuOpen(false)}
            />
            <button
              ref={toggleRef}
              onClick={() => setMenuOpen((open) => !open)}
              type="button"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? t("navigation.closeMenu") : t("navigation.openMenu")}
              className="-mr-2 flex h-11 w-11 cursor-pointer items-center justify-center rounded-[2px] text-ink transition-colors duration-200 hover:text-accent md:hidden"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-[18px] w-[18px]"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="square"
                aria-hidden="true"
              >
                {menuOpen ? (
                  <path d="M6 6l12 12M18 6L6 18" />
                ) : (
                  <path d="M4 9h16M4 15h16" />
                )}
              </svg>
            </button>
          </div>
        </nav>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-menu"
            className="fixed inset-0 z-40 bg-canvas/95 px-5 pb-8 pt-[72px] backdrop-blur-xl backdrop-saturate-[1.8] md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0 : dur.base, ease: ease.standard }}
          >
            <ul className="flex flex-col">
              {NAV_LINKS.map((link, index) => (
                <motion.li
                  key={link.href}
                  initial={{ opacity: 0, y: reduced ? 0 : 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: reduced ? 0 : dur.base,
                    ease: ease.out,
                    delay: reduced ? 0 : 0.04 + index * 0.05,
                  }}
                >
                  <Link
                    ref={index === 0 ? firstLinkRef : undefined}
                    href={link.href}
                    data-track={`nav_${link.key}`}
                    data-track-location="mobile_menu"
                    aria-current={isActive(link.href) ? "page" : undefined}
                    className={
                      "flex items-center justify-between border-b border-hairline py-4 font-display text-2xl tracking-tight transition-colors duration-200 " +
                      (isActive(link.href) ? "text-accent-2" : "text-ink hover:text-accent")
                    }
                  >
                    {t(`navigation.${link.key}`)}
                    <span aria-hidden="true" className="font-mono text-xs text-ink-faint">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </Link>
                </motion.li>
              ))}
            </ul>
            <div className="-mr-3 mt-8 flex items-center justify-between sm:hidden">
              <LanguageSwitcher />
              <ThemeToggle />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Spacer for the fixed header. */}
      <div aria-hidden="true" className="h-12" />
    </>
  );
}
