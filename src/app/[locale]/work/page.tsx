import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { enterLocale } from "@/i18n/server";
import type { Locale } from "@/i18n/config";
import { pageMetadata } from "@/lib/seo/metadata";
import { breadcrumbs, collectionPage } from "@/lib/seo/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import { REVIEWS, maltFigures, shownReviews } from "@/content/reviews";
import { WORK } from "@/content/work";
import { configured, site } from "@/config/site";
import { CheckSection } from "@/components/check/CheckSection";
import { ReviewCard } from "@/components/reviews/ReviewCard";
import { WorkCard } from "@/components/WorkCard";
import { PageHeader } from "@/components/ui/PageHeader";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ArrowRight, CTALink, QuietLink } from "@/components/ui/CTALink";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/Reveal";

type PageProps = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  enterLocale(locale);
  const t = await getTranslations({ locale, namespace: "workPage" });
  return pageMetadata({
    locale,
    path: "/work",
    title: t("metaTitle"),
    description: t("metaDescription", maltFigures(locale)),
  });
}

export default async function WorkPage({ params }: PageProps) {
  const { locale } = await params;
  enterLocale(locale);
  const t = await getTranslations();
  const reviews = shownReviews();

  return (
    <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
      {/* The builds only. Reviews of one's own business are not eligible for review
          markup, and Google treats marking them up as spam. */}
      <JsonLd
        data={collectionPage(
          locale,
          "/work",
          t("workPage.metaTitle"),
          WORK.map((item) => ({
            name: t(`workPage.items.${item.slug}.title`),
            description: t(`workPage.items.${item.slug}.tagline`),
            url: `${site.url}${item.href}`,
          })),
        )}
      />
      <JsonLd
        data={breadcrumbs(locale, [
          { name: t("meta.home"), path: "/" },
          { name: t("navigation.work"), path: "/work" },
        ])}
      />

      <PageHeader
        eyebrow={t("workPage.eyebrow")}
        title={t("workPage.title")}
        lede={t("workPage.lede", maltFigures(locale))}
      />

      <section className="mb-20">
        <SectionHeader
          title={t("workPage.reviewsTitle", { shown: reviews.length, total: REVIEWS.length })}
          lede={t("workPage.reviewsLede")}
          action={
            configured(site.links.malt) ? (
              <CTALink href={site.links.malt} external variant="ghost" trackId="malt" trackLocation="work">
                Malt
                <ArrowRight />
              </CTALink>
            ) : undefined
          }
        />
        {/* Columns rather than a grid: the reviews run from five words to fifty. */}
        <ul className="gap-5 sm:columns-2 lg:columns-3">
          {reviews.map((review) => (
            <li key={review.date + review.text.slice(0, 12)} className="mb-5 break-inside-avoid">
              <ReviewCard review={review} locale={locale} />
            </li>
          ))}
        </ul>
      </section>

      <section className="mb-20">
        <SectionHeader title={t("workPage.buildsTitle")} lede={t("workPage.buildsLede")} />
        <RevealGroup as="ul" className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {WORK.map((item) => (
            <RevealItem key={item.slug} as="li">
              <WorkCard
                item={item}
                title={t(`workPage.items.${item.slug}.title`)}
                tagline={t(`workPage.items.${item.slug}.tagline`)}
                linkLabel={t("workPage.readArticle")}
              />
            </RevealItem>
          ))}
        </RevealGroup>
        {/* A quiet way on: the form below is this page's ask. */}
        <Reveal className="mt-10">
          <QuietLink href="/services" trackId="see_services" trackLocation="work">
            {t("articleCta.link")}
          </QuietLink>
        </Reveal>
      </section>

      {/* Whoever comes here to check the person gets the form here, not a third page. */}
      <CheckSection id="check" location="work_closing" />
    </div>
  );
}
