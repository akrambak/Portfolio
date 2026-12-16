import { useTranslations } from "next-intl";
import { StoreCheck } from "@/components/check/StoreCheck";
import { Rule } from "@/components/schematic/Rule";
import { ArrowRight, CTALink } from "@/components/ui/CTALink";
import { configured, site } from "@/config/site";

interface CheckSectionProps {
  /** Which copy of the form this is, for analytics. */
  location: string;
  /** Anchor, placed on the form. Leave it out when the page has a form higher up. */
  id?: string;
}

/**
 * The end of a page: the store check once more, next to the two other ways to get an
 * answer. Some people will never type their address into a form but will pick up a phone.
 */
export function CheckSection({ location, id }: CheckSectionProps) {
  const t = useTranslations("closing");

  return (
    <div>
      <Rule className="mb-8 sm:mb-10" />
      {/* Source order is the phone's order: why, the form, then the other ways. */}
      <div className="grid grid-cols-1 gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,25rem)] lg:grid-rows-[auto_1fr]">
        <div className="lg:col-start-1 lg:row-start-1">
          <p className="mb-4 font-mono text-[0.68rem] uppercase tracking-[0.18em] text-ink-faint">
            {t("eyebrow")}
          </p>
          <h2 className="max-w-[18ch] font-display text-3xl font-medium tracking-[-0.03em] text-ink sm:text-[2.6rem] sm:leading-[1.1]">
            {t("title")}
          </h2>
          <p className="mt-4 max-w-[52ch] text-base leading-relaxed text-ink-muted">{t("body")}</p>
        </div>

        <div
          id={id}
          className="scroll-mt-16 lg:col-start-2 lg:row-span-2 lg:row-start-1"
        >
          <StoreCheck location={location} level={3} />
        </div>

        <div className="lg:col-start-1 lg:row-start-2">
          <h3 className="font-display text-lg font-medium text-ink">{t("talkTitle")}</h3>
          <p className="mt-2 max-w-[52ch] text-base leading-relaxed text-ink-muted">
            {t("talkBody")}
          </p>
          {configured(site.links.calendly) && (
            <div className="mt-5">
              <CTALink
                href={site.links.calendly}
                external
                variant="ghost"
                trackId="book_call"
                trackLocation={location}
              >
                {t("bookCall")}
                <ArrowRight />
              </CTALink>
            </div>
          )}
          <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-4 text-sm">
            {site.phone && (
              <div>
                <dt className="text-ink-faint">{t("phone")}</dt>
                <dd className="mt-1">
                  <a
                    href={`tel:${site.phone.href}`}
                    data-track-location={location}
                    className="inline-flex min-h-8 items-center whitespace-nowrap font-mono text-base text-accent underline decoration-hairline-strong underline-offset-4 transition-colors duration-200 hover:text-ink"
                  >
                    {site.phone.label}
                  </a>
                </dd>
              </div>
            )}
            {configured(site.email) && (
              <div>
                <dt className="text-ink-faint">{t("email")}</dt>
                <dd className="mt-1">
                  <a
                    href={`mailto:${site.email}`}
                    data-track-location={location}
                    className="inline-flex min-h-8 items-center font-mono text-base text-accent underline decoration-hairline-strong underline-offset-4 transition-colors duration-200 hover:text-ink"
                  >
                    {site.email}
                  </a>
                </dd>
              </div>
            )}
          </dl>
        </div>
      </div>
    </div>
  );
}
