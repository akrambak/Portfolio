"use client";

import { motion, useReducedMotion } from "framer-motion";
import { LABEL_TEXT } from "@/components/contact/fields";
import { FieldError } from "@/components/contact/FieldError";
import { dur, ease } from "@/lib/motion";

/**
 * A chip group that is a real form control.
 *
 * The chips in BlogClientPage and LanguageSwitcher are `<button aria-pressed>`
 * inside a `role="group"` — correct for a filter, wrong here. These are native radios and
 * checkboxes wearing the same visual, which buys arrow-key roving inside a radio group, one
 * tab stop per group, Space to toggle a checkbox, and "radio, 3 of 5, selected" announcements
 * without a line of keyboard JS. Reimplementing that with role="radio" and a hand-rolled
 * roving tabindex would be five chances to ship a keyboard trap.
 *
 * The input is a full-bleed transparent overlay rather than `opacity-0` or `sr-only`: an
 * `opacity-0` element cannot paint a focus ring, and a 1px `sr-only` control makes Chrome
 * anchor its validation bubble to a 1px box off in the corner. Full-size and transparent, the
 * ring and the bubble both land on the chip you can actually see.
 */

export interface ChoiceOption {
  value: string;
  label: string;
}

interface ChoiceGroupProps {
  /**
   * Unique per page. This is simultaneously the radio group name, the payload key and the
   * layoutId seed — reuse it on a second group and the pill will fly between two unrelated
   * questions.
   */
  name: string;
  legend: string;
  options: ChoiceOption[];
  kind: "single" | "multi";
  /** string for "single", string[] for "multi". */
  value: string | string[];
  onChange: (next: string | string[]) => void;
  /** Rendered inside the legend. Absent means the group is required. */
  optionalLabel?: string;
  invalid?: boolean;
  errorId?: string;
  error?: string;
  disabled?: boolean;
}

/** The field label of fields.ts, with a little more room above the chips. */
const LEGEND = "mb-3 " + LABEL_TEXT;

/**
 * `has-[:focus-visible]` relays the ring from the invisible input to the visible chip. The
 * values mirror the global rule in globals.css (2px focus colour, offset 2, square) so a
 * focused chip looks like every other focused control on the site.
 */
const CHIP =
  "relative inline-flex h-11 cursor-pointer select-none items-center rounded-[2px] px-4 " +
  "font-mono text-xs tracking-tight transition-colors duration-200 " +
  "has-[:focus-visible]:rounded-none has-[:focus-visible]:outline has-[:focus-visible]:outline-2 " +
  "has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus " +
  "has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-60";

// A chosen chip is filled, so like every filled control it adds a line of its label colour
// inside when focused: the ring alone, in the ink, can vanish beside a dark fill. The
// label is select-none, so it needs no selection colours.
const CHIP_ON =
  "text-accent-on has-[:focus-visible]:inset-ring-2 has-[:focus-visible]:inset-ring-accent-on";
// The control edge, as on every field and outline button: a chip is something to press.
const CHIP_OFF = "border border-control text-ink-muted hover:border-ink hover:text-ink";

const INPUT =
  "peer absolute inset-0 m-0 h-full w-full cursor-pointer appearance-none rounded-[2px] " +
  "border-0 bg-transparent disabled:cursor-not-allowed";

export function ChoiceGroup({
  name,
  legend,
  options,
  kind,
  value,
  onChange,
  optionalLabel,
  invalid = false,
  errorId,
  error,
  disabled = false,
}: ChoiceGroupProps) {
  const reduced = useReducedMotion();
  const selected = Array.isArray(value) ? value : [value];

  const toggle = (option: string) => {
    if (kind === "single") {
      onChange(option);
      return;
    }
    onChange(
      selected.includes(option)
        ? selected.filter((entry) => entry !== option)
        : [...selected, option],
    );
  };

  return (
    /* No margin class here: `m-0` outranks the parent's `space-y` and glued the groups
       together. Tailwind's reset already zeroes the browser's own fieldset margin. */
    <fieldset className="border-0 p-0" disabled={disabled}>
      <legend className={LEGEND}>
        {legend}
        {/* The space is load-bearing: without a text node between them the accessible
            name of the group comes out as "Budget(optional)". In sentence case the marker
            needs its brackets, or it reads as part of the label ("Échéance facultatif"). */}
        {optionalLabel && (
          <>
            {" "}
            <span className="ml-2 font-normal text-ink-faint">{optionalLabel}</span>
          </>
        )}
      </legend>

      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const checked = selected.includes(option.value);

          return (
            <label key={option.value} className={CHIP + " " + (checked ? CHIP_ON : CHIP_OFF)}>
              <input
                type={kind === "single" ? "radio" : "checkbox"}
                name={name}
                value={option.value}
                checked={checked}
                onChange={() => toggle(option.value)}
                aria-invalid={invalid || undefined}
                aria-describedby={invalid && errorId ? errorId : undefined}
                className={INPUT}
              />

              {checked &&
                (kind === "single" ? (
                  /* One pill per group, sliding between chips — the blog filter's gesture. */
                  <motion.span
                    layoutId={`pill-${name}`}
                    aria-hidden="true"
                    className="absolute inset-0 -z-10 rounded-[2px] bg-accent-fill"
                    transition={
                      reduced
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 380, damping: 32 }
                    }
                  />
                ) : (
                  /*
                   * No layoutId on a multi-select: one pill cannot occupy four chips, and a
                   * shared id would tear it between them. Each fill arrives on its own.
                   */
                  <motion.span
                    aria-hidden="true"
                    className="absolute inset-0 -z-10 rounded-[2px] bg-accent-fill"
                    initial={{ opacity: reduced ? 1 : 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: reduced ? 0 : dur.micro, ease: ease.out }}
                  />
                ))}

              {option.label}
            </label>
          );
        })}
      </div>

      {invalid && error && <FieldError id={errorId}>{error}</FieldError>}
    </fieldset>
  );
}
