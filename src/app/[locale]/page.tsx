import type { Metadata } from "next";
import { getFormatter, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { enterLocale } from "@/i18n/server";
import type { Locale } from "@/i18n/config";
import { pageMetadata } from "@/lib/seo/metadata";
import { getSortedPostsData } from "@/lib/mdxUtils";
import { maltFigures, reviewsById } from "@/content/reviews";
import { NO_FIXES, prestashop9 } from "@/content/services/prestashop-9";
import { CheckSection } from "@/components/check/CheckSection";
import { Hero } from "@/components/home/Hero";
import { PostCard } from "@/components/PostCard";
import { ReviewCard } from "@/components/reviews/ReviewCard";
import { HowItWorks } from "@/components/services/HowItWorks";
import { ServiceCards } from "@/components/services/ServiceCards";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ArrowRight, CTALink } from "@/components/ui/CTALink";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/Reveal";

const SECTION = "mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20";

/** The two that mention PrestaShop, and the one about a store down at the worst moment. */
const REVIEWS = ["rare-gem", "syana", "outage"];

type PageProps = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  // No `title`: the layout's default is the home page's title, and restating it
  // here would run it through the "%s — name" template a second time.
  return pageMetadata({ locale, path: "/", description: t("description") });
}

export default async function HomePage({ params }: PageProps) {
  const { locale } = await params;
  enterLocale(locale);
  const t = await getTranslations();
  const format = await getFormatter({ locale });

  // This page talks to store owners, so articles about PrestaShop come first: the earlier
  // the tag, the more the article is about it. The rest keep their order, newest first.
  const rank = (tags: string[] = []) =>
    tags.includes("PrestaShop") ? tags.indexOf("PrestaShop") : tags.length;
  const posts = [...getSortedPostsData()]
    .sort((a, b) => rank(a.frontmatter.tags) - rank(b.frontmatter.tags))
    .slice(0, 3);

  return (
    <>
      <Hero locale={locale} />

      <section className="border-y border-hairline bg-band">
        <div className={SECTION}>
          <SectionHeader
            figure={1}
            eyebrow={t("useCases.eyebrow")}
            title={t("useCases.title")}
            lede={t("useCases.lede")}
          />
          <ServiceCards locale={locale} location="home_use_cases" />

          {/*
            The one reason to act now that is true and checkable. The date is the PrestaShop 9
            page's checkedOn and the versions are its NO_FIXES, both in prestashop-9.ts,
            which change with that page's table.
          */}
          {prestashop9.checkedOn && (
            <p className="mt-6 max-w-[62ch] text-base leading-relaxed text-ink-muted">
              {t.rich("useCases.versions", {
                date: format.dateTime(new Date(prestashop9.checkedOn), {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                  timeZone: "UTC",
                }),
                versions: format.list(NO_FIXES),
                link: (chunks) => (
                  <Link
                    href="/services/prestashop-9#versions"
                    className="text-accent underline decoration-control underline-offset-4 transition-colors duration-200 hover:text-ink"
                  >
                    {chunks}
                  </Link>
                ),
              })}
            </p>
          )}

          <Reveal className="mt-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-[62ch] text-base leading-relaxed text-ink-muted">
              <strong className="font-medium text-ink">{t("useCases.otherTitle")}</strong>{" "}
              {t("useCases.otherBody")}
            </p>
            <div className="shrink-0">
              <CTALink
                href="/contact"
                variant="ghost"
                trackId="other_need"
                trackLocation="home_use_cases"
              >
                {t("useCases.otherCta")}
                <ArrowRight />
              </CTALink>
            </div>
          </Reveal>
        </div>
      </section>

      <section className={SECTION}>
        <HowItWorks figure={2} />
      </section>

      <section className={SECTION}>
        <SectionHeader
          figure={3}
          eyebrow={t("reviews.eyebrow")}
          title={t("reviews.title")}
          lede={t("reviews.lede", maltFigures(locale))}
          action={
            <CTALink href="/work" variant="ghost" trackId="more_reviews" trackLocation="home_reviews">
              {t("reviews.viewAll")}
              <ArrowRight />
            </CTALink>
          }
        />
        <RevealGroup as="ul" className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {reviewsById(REVIEWS).map((review) => (
            <RevealItem key={review.id} as="li">
              <ReviewCard review={review} locale={locale} />
            </RevealItem>
          ))}
        </RevealGroup>
      </section>

      {posts.length > 0 && (
        <section className={SECTION}>
          <SectionHeader
            figure={4}
            eyebrow={t("writingSection.eyebrow")}
            title={t("writingSection.title")}
            lede={t("writingSection.lede")}
            action={
              <CTALink href="/blog" variant="ghost">
                {t("writingSection.viewAll")}
                <ArrowRight />
              </CTALink>
            }
          />
          <RevealGroup
            as="ul"
            className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
          >
            {posts.map((post) => (
              <RevealItem key={post.slug} as="li">
                <PostCard
                  post={post}
                  locale={locale}
                  compact
                  readingTimeLabel={t("writingSection.readingTime", {
                    minutes: post.readingMinutes,
                  })}
                />
              </RevealItem>
            ))}
          </RevealGroup>
        </section>
      )}

      <section className="mx-auto max-w-6xl px-5 pb-8 pt-8 sm:px-8">
        <Reveal>
          <CheckSection location="home_closing" />
        </Reveal>
      </section>
    </>
  );
}
