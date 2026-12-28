import type { ReactNode } from "react";

/**
 * A field's error, for both forms: the danger colour, a mark, and a sentence at reading
 * size.
 *
 * The mark carries the meaning for anyone who cannot tell the colour apart. The
 * sentence is in the body face at 14px: the 12px monospace line it replaces, in the
 * redline, looked like the dashes of the list beside it.
 *
 * `role="alert"` as before, so the sentence is read out when it appears; the mark is
 * hidden from screen readers, which already hear the field announced as invalid.
 */
export function FieldError({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <p
      id={id}
      role="alert"
      className="mt-2 flex items-start gap-2 text-sm font-medium leading-snug text-danger"
    >
      <svg
        viewBox="0 0 16 16"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="mt-px h-4 w-4 shrink-0"
      >
        <path d="M8 2.5 14 13H2z" />
        <path d="M8 6.5v3M8 11.3v.2" />
      </svg>
      <span>{children}</span>
    </p>
  );
}
