import { useTranslations } from "next-intl";
import { PlateHover } from "@/components/PlateHover";
import { RevealGroup, RevealItem } from "@/components/motion/Reveal";
import { ArrowRight } from "@/components/ui/CTALink";
import { SERVICES, serviceContent } from "@/content/services";
import type { Locale } from "@/i18n/config";
import { Link } from "@/i18n/navigation";

interface ServiceCardsProps {
  locale: Locale;
  /** Where the cards are, for analytics. */
  location: string;
  /**
   * On a phone each card keeps only the part of its summary that says what its price buys
   * (`summaryOnPhone`, a sentence or two). The home page asks for it: on a 375 px phone its
   * four cards took 1,670 px in French, and 1,488 px this way.
   */
  brief?: boolean;
}

/**
 * The summary with everything but its phone part hidden under 640 px. Hidden with
 * display: none, so a screen reader on a phone hears what a phone shows.
 */
function briefSummary(summary: string, kept: string, slug: string) {
  const at = summary.indexOf(kept);
  if (at < 0) throw new Error(`summaryOnPhone of "${slug}" is not part of its summary`);
  const before = summary.slice(0, at);
  const after = summary.slice(at + kept.length);
  return (
    <>
      {before && <span className="max-sm:hidden">{before}</span>}
      {kept}
      {after && <span className="max-sm:hidden">{after}</span>}
    </>
  );
}

/** The four problems a store owner recognises, each with its price and its page. */
export function ServiceCards({ locale, location, brief = false }: ServiceCardsProps) {
  const t = useTranslations("useCases");

  return (
    <RevealGroup as="ul" className="grid grid-cols-1 gap-5 md:grid-cols-2">
      {SERVICES.map((service) => {
        const content = serviceContent(service, locale);
        return (
          <RevealItem key={service.slug} as="li">
            <PlateHover className="h-full border border-hairline bg-surface transition-colors duration-300 hover:border-accent">
              <article className="flex h-full flex-col p-6 sm:p-8">
                <h3 className="font-display text-xl font-medium leading-snug tracking-[-0.02em] text-ink sm:text-2xl">
                  {locale === "fr" ? `« ${content.problem} »` : `“${content.problem}”`}
                </h3>
                <p className="mt-3 flex-grow text-base leading-relaxed text-ink-muted">
                  {brief
                    ? briefSummary(content.summary, content.summaryOnPhone, service.slug)
                    : content.summary}
                </p>
                <div className="mt-6 border-t border-hairline pt-4">
                  <p className="font-display text-lg font-medium text-ink">{content.price}</p>
                  {/* Stretched link: the whole card is the target, one stop for the keyboard. */}
                  <Link
                    href={`/services/${service.slug}`}
                    data-track={`service_${service.slug}`}
                    data-track-location={location}
                    className="mt-2 inline-flex items-center gap-2 font-mono text-sm text-accent underline decoration-control underline-offset-4 after:absolute after:inset-0 after:content-['']"
                  >
                    {t("link", { service: content.name })}
                    <ArrowRight className="shrink-0 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </Link>
                </div>
              </article>
            </PlateHover>
          </RevealItem>
        );
      })}
    </RevealGroup>
  );
}
