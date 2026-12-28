import { useTranslations } from "next-intl";
import { Reveal } from "@/components/motion/Reveal";
import { maltFigures } from "@/content/reviews";
import type { Locale } from "@/i18n/config";

/**
 * Malt's average at the size of a figure, above the reviews, beside the sentence that
 * says where it comes from. It used to be that sentence alone, at 16 px: the strongest
 * fact on the page set as body text.
 */
export function RatingBand({ locale }: { locale: Locale }) {
  const t = useTranslations("reviews");
  const figures = maltFigures(locale);

  return (
    <Reveal className="mb-8 flex flex-col gap-4 border-y border-hairline py-6 sm:flex-row sm:items-center sm:gap-8">
      {/* For the eye only: the sentence beside it gives the same figure in words. */}
      <p
        aria-hidden="true"
        className="flex shrink-0 items-baseline font-display font-medium leading-none tracking-[-0.03em] text-ink"
      >
        <svg
          viewBox="0 0 20 20"
          fill="currentColor"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinejoin="round"
          className="mr-2.5 h-7 w-7 shrink-0 self-center text-accent-2"
        >
          <path d="M10 1.8l2.5 5.2 5.7.8-4.1 4 1 5.7-5.1-2.7-5.1 2.7 1-5.7-4.1-4 5.7-.8z" />
        </svg>
        <span className="text-5xl">{figures.rating}</span>
        <span className="text-2xl text-ink-muted">/5</span>
      </p>
      <p className="max-w-[60ch] text-base leading-relaxed text-ink-muted">
        {t("lede", figures)}
      </p>
    </Reveal>
  );
}
