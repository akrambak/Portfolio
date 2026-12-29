import { useTranslations } from "next-intl";
import { StoreCheck } from "@/components/check/StoreCheck";
import { Rule } from "@/components/schematic/Rule";
import { ArrowRight, CTALink } from "@/components/ui/CTALink";
import { TITLE_SECTION } from "@/components/ui/type";
import { configured, site } from "@/config/site";

interface CheckSectionProps {
  /** Which copy of the form this is, for analytics. */
  location: string;
  /**
   * Anchor, placed on the form. `check` only where no form is higher up, since the header
   * button leads to `#check` (on the home page, to whichever of `check` and `check-end`
   * is nearer); on the home page the hero's form has it.
   */
  id?: string;
}

/** What the steps already promise, said again where the visitor decides. */
const PROMISES = ["price", "copy", "approval"] as const;

/**
 * The closing ask of a page: the store check once more, next to the two other ways to get
 * an answer. Some people will never type their address into a form but will pick up a phone.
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
          <h2 className={TITLE_SECTION + " max-w-[18ch] text-ink"}>{t("title")}</h2>
          <p className="mt-4 max-w-[52ch] text-base leading-relaxed text-ink-muted">{t("body")}</p>
        </div>

        <div
          id={id}
          className="scroll-mt-2 lg:col-start-2 lg:row-span-2 lg:row-start-1"
        >
          <StoreCheck location={location} level={3} />
        </div>

        <div className="lg:col-start-1 lg:row-start-2">
          {/* Steps 3 and 4 in three lines. On a wide screen they fill the column that
              used to end well above the form; on a phone they follow the form. The tick
              is drawn, not filled, so contrast themes keep it. */}
          <ul className="mb-10 space-y-3">
            {PROMISES.map((key) => (
              <li key={key} className="flex gap-3 text-base leading-snug text-ink">
                <svg
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="square"
                  className="mt-[3px] h-4 w-4 shrink-0 text-emphasis"
                >
                  <path d="M3 12.5 L9.5 19 L21 5" vectorEffect="non-scaling-stroke" />
                </svg>
                {t(`promises.${key}`)}
              </li>
            ))}
          </ul>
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
                    className="inline-flex min-h-8 items-center whitespace-nowrap font-mono text-base text-accent underline decoration-control underline-offset-4 transition-colors duration-200 hover:text-ink"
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
                    className="inline-flex min-h-8 items-center font-mono text-base text-accent underline decoration-control underline-offset-4 transition-colors duration-200 hover:text-ink"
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
