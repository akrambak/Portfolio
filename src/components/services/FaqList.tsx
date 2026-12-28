import { renderText } from "@/components/content/renderText";

interface FaqListProps {
  entries: Array<{ q: string; a: string }>;
  className?: string;
}

/**
 * Questions with their answers in full, not folded away: people scan for the one they
 * have, and an answer nobody opened answers nothing.
 */
export function FaqList({ entries, className = "" }: FaqListProps) {
  return (
    <dl className={"grid grid-cols-1 gap-x-12 gap-y-8 " + className}>
      {entries.map(({ q, a }) => (
        <div key={q} className="max-w-[64ch]">
          <dt className="font-display text-lg font-medium leading-snug tracking-tight text-ink">
            {q}
          </dt>
          <dd className="mt-2 text-base leading-relaxed text-ink-muted [&_a]:text-accent [&_a]:underline [&_a]:decoration-control [&_a]:underline-offset-4">
            {renderText(a)}
          </dd>
        </div>
      ))}
    </dl>
  );
}
