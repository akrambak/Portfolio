import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { enterLocale } from "@/i18n/server";
import type { Locale } from "@/i18n/config";
import { pageMetadata } from "@/lib/seo/metadata";
import { breadcrumbs } from "@/lib/seo/schema";
import { site } from "@/config/site";
import { maltFigures } from "@/content/reviews";
import { CheckSection } from "@/components/check/CheckSection";
import { JsonLd } from "@/components/seo/JsonLd";
import { PageHeader } from "@/components/ui/PageHeader";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/Reveal";
import { QuietLink } from "@/components/ui/CTALink";
import { BLOCK_TITLE, EYEBROW } from "@/components/ui/type";

const STORY = ["story1", "story2", "story3"] as const;
const SKILLS = ["prestashop", "magento", "ai", "backend", "frontend", "mobile"] as const;
const HIGHLIGHTS = ["languages", "place", "reply"] as const;

const H2 = "mb-6 " + BLOCK_TITLE;

type PageProps = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  enterLocale(locale);
  const t = await getTranslations({ locale, namespace: "aboutPage" });
  return pageMetadata({
    locale,
    path: "/about",
    title: t("metaTitle"),
    description: t("metaDescription", { stores: site.storesWorkedOn, ...maltFigures(locale) }),
  });
}

export default async function AboutPage({ params }: PageProps) {
  const { locale } = await params;
  enterLocale(locale);
  const t = await getTranslations();

  return (
    <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
      <JsonLd
        data={breadcrumbs(locale, [
          { name: t("meta.home"), path: "/" },
          { name: t("navigation.about"), path: "/about" },
        ])}
      />
      <PageHeader
        eyebrow={t("aboutPage.eyebrow")}
        title={t("aboutPage.title")}
        lede={t("aboutPage.lede", { stores: site.storesWorkedOn, ...maltFigures(locale) })}
      />

      <div className="mb-20 grid grid-cols-1 gap-16 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-20">
        <div className="space-y-16">
          <section>
            <h2 className={H2}>{t("aboutPage.storyTitle")}</h2>
            <div className="max-w-[64ch] space-y-5 text-base leading-relaxed text-ink-muted sm:text-lg">
              {STORY.map((key) => (
                <p key={key}>{t(`aboutPage.${key}`)}</p>
              ))}
            </div>
          </section>

          <Reveal as="section">
            <h2 className={H2}>{t("aboutPage.philosophyTitle")}</h2>
            <p className="max-w-[62ch] border-l-2 border-accent pl-6 text-base leading-relaxed text-ink sm:text-lg">
              {t("aboutPage.philosophy")}
            </p>
          </Reveal>

          {/* A quiet way on: the form at the foot of the page is its ask. */}
          <Reveal>
            <QuietLink href="/services" trackId="see_services" trackLocation="about">
              {t("aboutPage.cta")}
            </QuietLink>
          </Reveal>
        </div>

        {/* Sidebar */}
        <div className="space-y-12">
          <section>
            <h2 className={H2}>{t("aboutPage.skillsTitle")}</h2>
            <RevealGroup as="ul" className="space-y-2.5">
              {SKILLS.map((key) => (
                <RevealItem
                  key={key}
                  as="li"
                  className="flex gap-3 rounded-[2px] border border-hairline bg-surface px-4 py-3 text-sm leading-relaxed text-ink-muted"
                >
                  <span aria-hidden="true" className="mt-[0.45rem] h-1 w-1 shrink-0 rounded-full bg-accent" />
                  {t(`aboutPage.skills.${key}`)}
                </RevealItem>
              ))}
            </RevealGroup>
          </section>

          <Reveal as="section">
            <h2 className={H2}>{t("aboutPage.highlightsTitle")}</h2>
            <dl className="space-y-4">
              {HIGHLIGHTS.map((key) => (
                <div key={key}>
                  {/* Labels muted, answers in the ink, as on the contact page's card. */}
                  <dt className={EYEBROW}>
                    {t(`aboutPage.highlights.${key}.label`)}
                  </dt>
                  <dd className="mt-1.5 text-base leading-relaxed text-ink">
                    {t(`aboutPage.highlights.${key}.value`)}
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </div>

      {/* Whoever comes here to check the person gets the form here, not a third page. */}
      <CheckSection id="check" location="about_closing" />
    </div>
  );
}
