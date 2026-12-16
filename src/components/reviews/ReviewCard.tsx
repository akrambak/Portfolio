import { useTranslations } from "next-intl";
import type { Review } from "@/content/reviews";
import type { Locale } from "@/i18n/config";
import { finishCopy } from "@/i18n/copy";

const QUOTE_MARKS: Record<Locale, [string, string]> = {
  en: ["“", "”"],
  fr: ["« ", " »"],
};

/** One client review, signed. Who wrote it and when is part of what makes it believable. */
export function ReviewCard({ review, locale }: { review: Review; locale: Locale }) {
  const t = useTranslations("reviews");
  if (!review.quote) return null;

  const [open, close] = QUOTE_MARKS[locale];
  const author =
    review.name && review.company
      ? `${review.name}, ${review.company}`
      : (review.name ?? t("anonymous"));
  const date = new Date(review.date).toLocaleDateString(locale, {
    year: "numeric",
    month: "long",
    timeZone: "UTC",
  });

  return (
    <figure className="flex h-full flex-col border border-hairline bg-surface p-6">
      <p className="flex gap-1 text-accent-2">
        <span className="sr-only">{t("stars", { rating: review.rating })}</span>
        {Array.from({ length: 5 }, (_, index) => (
          <svg
            key={index}
            viewBox="0 0 20 20"
            aria-hidden="true"
            className="h-4 w-4"
            fill={index < review.rating ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinejoin="round"
          >
            <path d="M10 1.8l2.5 5.2 5.7.8-4.1 4 1 5.7-5.1-2.7-5.1 2.7 1-5.7-4.1-4 5.7-.8z" />
          </svg>
        ))}
      </p>
      <blockquote className="mt-4 flex-grow text-base leading-relaxed text-ink">
        <p>
          {open}
          {finishCopy(locale, review.quote[locale])}
          {close}
        </p>
      </blockquote>
      <figcaption className="mt-5 border-t border-hairline pt-4 text-sm text-ink">
        {author}
        <span className="mt-1 block font-mono text-xs text-ink-faint">
          <time dateTime={review.date.slice(0, 7)}>{date}</time>
          {locale !== "fr" && <> · {t("translated")}</>}
        </span>
      </figcaption>
    </figure>
  );
}
