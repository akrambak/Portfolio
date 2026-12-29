"use client";

import { motion, useReducedMotion } from "framer-motion";
import { drawVariants } from "@/lib/motion";
import { CornerBrackets } from "@/components/schematic/CornerBrackets";
import { TILES, type TileRoute } from "@/lib/enquiry";
import { LABEL_TEXT } from "@/components/contact/fields";

/**
 * The routing band: pick the intent, and the sheet below asks only what that intent needs.
 *
 * A drawing sheet routes before it details, so choosing first is native here rather than
 * imported from SaaS onboarding. The selection is a plate that TRAVELS (the blog filter's
 * `layoutId` pill) rather than a card that expands — framer's layout projection scale-distorts hairlines
 * and mono tracking mid-transition, and a system built entirely out of 1px rules cannot
 * survive a smeared hairline.
 *
 * A chosen tile is a state, not a button: the raised tone, a 2px ink frame and a tick,
 * with the text in the ink. It used to wear the send button's fill with white text, at
 * the size of a card, and so looked like a second main button, larger than the real one.
 *
 * Spans are deliberately uneven, so four tiles do not read as a table: 2+1 / 1+2 on
 * lg, full / half+half / full on mobile. One rhythm, no separate mobile layout.
 */

/** Plan-view marks. Abstract schematics, not pictograms — two or three strokes each. */
const GLYPHS: Record<TileRoute, string[]> = {
  // A pipeline: three nodes wired left to right.
  project: ["M3 12h4M11 12h4M19 12h2", "M9 12m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0", "M17 12m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0"],
  // A query: one stroke branching to a terminal mark.
  question: ["M4 6h8a4 4 0 0 1 0 8h-2", "M10 14v3", "M10 20v1"],
  // A frame with a seat: an org boundary and a position inside it.
  hiring: ["M3 5h18v14H3z", "M8 15v-2a4 4 0 0 1 8 0v2"],
  // A signal: three rising strokes, the smallest possible mark.
  hello: ["M4 15v-3", "M10 18V9", "M16 15v-3", "M21 12h-1"],
};

interface RouteTilesProps {
  value: TileRoute;
  onChange: (route: TileRoute) => void;
  legend: string;
  labels: Record<TileRoute, { label: string; body: string }>;
  disabled?: boolean;
}

/**
 * Uneven on purpose so the eye moves, and so the two high-intent routes read as the
 * wider targets they should be.
 */
const SPANS: Record<TileRoute, string> = {
  project: "col-span-2",
  question: "col-span-1",
  hiring: "col-span-1",
  hello: "col-span-2",
};

/*
 * `isolate` is load-bearing. The selected plate and its frame are `-z-10` children; without
 * a stacking context of the tile's own, they were painted under the tile's white
 * background and vanished (when the plate was the button fill, that left white text on
 * white: a blank box). With it, they sit above the tile's background and below its text.
 */
const TILE =
  "group relative isolate flex h-full min-h-[5.5rem] cursor-pointer flex-col justify-between " +
  "rounded-[2px] border bg-surface p-4 transition-colors duration-200 sm:min-h-[7rem] sm:p-5 " +
  "has-[:focus-visible]:rounded-none has-[:focus-visible]:outline has-[:focus-visible]:outline-2 " +
  "has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus";

export function RouteTiles({
  value,
  onChange,
  legend,
  labels,
  disabled = false,
}: RouteTilesProps) {
  const reduced = useReducedMotion();

  return (
    <fieldset className="m-0 border-0 p-0" disabled={disabled}>
      {/* Shown like the form's other questions (ChoiceGroup's legends). */}
      <legend className={"mb-3 " + LABEL_TEXT}>{legend}</legend>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
        {TILES.map((route, index) => {
          const selected = value === route;
          const bodyId = `route-${route}-body`;
          const labelId = `route-${route}-label`;

          return (
            <label
              key={route}
              className={
                TILE +
                " " +
                SPANS[route] +
                " " +
                (selected ? "border-ink" : "border-control hover:border-ink")
              }
            >
              {/*
                Named and described explicitly. Left to the implicit wrapping label the
                computed name comes out as "01New projectScope, budget and timeline. The
                full brief." — the decorative node number swallowed into it, and the body
                copy announced twice, once as the name and again as the description.
              */}
              <input
                type="radio"
                name="route"
                value={route}
                checked={selected}
                onChange={() => onChange(route)}
                aria-labelledby={labelId}
                aria-describedby={bodyId}
                className="peer absolute inset-0 m-0 h-full w-full cursor-pointer appearance-none rounded-[2px] border-0 bg-transparent"
              />

              {/*
                Only the fill travels. Framer's layout projection scales the moving element,
                and a border on it would stretch with it: about 4px or 1px instead of 2px
                mid-slide, between a wide tile and a narrow one. So the frame is a second,
                still element, drawn after the plate over the tile's own edge. A border and
                not a shadow: Windows contrast themes keep borders and drop shadows and
                backgrounds, and there the frame and the tick are what mark the choice.
              */}
              {selected && (
                <>
                  <motion.span
                    layoutId="route-fill"
                    aria-hidden="true"
                    className="absolute -inset-px -z-10 rounded-[2px] bg-raised"
                    transition={
                      reduced ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 32 }
                    }
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-px -z-10 rounded-[2px] border-2 border-ink"
                  />
                </>
              )}

              <CornerBrackets active={selected} />

              {/* The tick sits by the number, which has room: beside the label it took width
                  from the text and broke "Une question" over two lines on a 320 px phone. */}
              <span
                aria-hidden="true"
                className={
                  "flex items-center gap-2 font-mono text-xs tracking-[0.16em] " +
                  (selected ? "text-ink-muted" : "text-ink-faint")
                }
              >
                {String(index + 1).padStart(2, "0")}
                {selected && <Tick reduced={reduced} />}
              </span>

              {/*
                Re-mounted on selection so the stroke redraws itself. `initial={false}` on the
                idle branch renders the mark already finished — an unselected tile is a drawn
                glyph, not a blank box waiting for a frame loop.
              */}
              <RouteGlyph
                key={selected ? "drawn" : "static"}
                paths={GLYPHS[route]}
                draw={selected}
                reduced={reduced}
                className={
                  "absolute right-4 top-4 h-5 w-5 sm:right-5 sm:top-5 " +
                  (selected ? "text-ink" : "text-ink-faint")
                }
              />

              <span className="mt-3">
                <span
                  id={labelId}
                  className="block font-display text-sm font-semibold tracking-[-0.02em] text-ink sm:text-base"
                >
                  {labels[route].label}
                </span>
                {/* 6.80:1 on the raised tone, 6.90:1 in the dark theme. */}
                <span
                  id={bodyId}
                  className="mt-1.5 hidden max-w-[38ch] text-sm leading-relaxed text-ink-muted lg:block"
                >
                  {labels[route].body}
                </span>
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

/** The chosen mark, drawn like the glyphs: so the choice never rests on colour alone. */
function Tick({ reduced }: { reduced: boolean | null }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="square"
      className="h-3.5 w-3.5 shrink-0 text-ink"
    >
      <motion.path
        d="M3 12.5 L9.5 19 L21 5"
        vectorEffect="non-scaling-stroke"
        variants={drawVariants(reduced, 0.12)}
        initial={reduced ? false : "hidden"}
        animate="visible"
      />
    </svg>
  );
}

function RouteGlyph({
  paths,
  draw,
  reduced,
  className,
}: {
  paths: string[];
  draw: boolean;
  reduced: boolean | null;
  className: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="square"
      className={className}
    >
      {paths.map((d, index) => (
        <motion.path
          key={d}
          d={d}
          vectorEffect="non-scaling-stroke"
          variants={drawVariants(reduced, index * 0.08)}
          initial={draw && !reduced ? "hidden" : false}
          animate="visible"
        />
      ))}
    </svg>
  );
}
