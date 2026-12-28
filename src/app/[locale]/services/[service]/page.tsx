import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { enterLocale } from "@/i18n/server";
import { routing } from "@/i18n/routing";
import { POST_LANG, type Locale } from "@/i18n/config";
import { Link } from "@/i18n/navigation";
import { reviewsById } from "@/content/reviews";
import { SERVICES, serviceBySlug, serviceContent } from "@/content/services";
import { getSortedPostsData } from "@/lib/mdxUtils";
import { pageMetadata } from "@/lib/seo/metadata";
import { breadcrumbs, faqPage, service as serviceNode } from "@/lib/seo/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import { StoreCheck } from "@/components/check/StoreCheck";
import { ContentBlock } from "@/components/content/ContentBlock";
import { ReviewCard } from "@/components/reviews/ReviewCard";
import { TITLE_PAGE } from "@/components/ui/type";
import { FaqList } from "@/components/services/FaqList";

const H2 =
  "border-t border-hairline pt-6 font-display text-2xl font-medium tracking-[-0.02em] text-ink";

/**
 * On a wide screen the text runs on the left and the form beside it all the way down. On
 * a phone the page takes the home page's order: the title, the form, then the rest. The
 * source follows the phone, and the grid moves the form into its column, spanning both
 * rows so that it can stay pinned beside the text.
 */
const COLUMNS =
  "lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:grid-rows-[auto_1fr] lg:gap-x-16";

type PageProps = { params: Promise<{ locale: Locale; service: string }> };

/** Only the services that exist: anything else under /services is a 404, not a render. */
export const dynamicParams = false;

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    SERVICES.map((service) => ({ locale, service: service.slug })),
  );
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, service: slug } = await params;
  enterLocale(locale);
  const service = serviceBySlug(slug);
  if (!service) notFound();

  const content = serviceContent(service, locale);
  return pageMetadata({
    locale,
    path: `/services/${slug}`,
    title: content.metaTitle,
    description: content.metaDescription,
    ownImage: true,
  });
}

export default async function ServicePage({ params }: PageProps) {
  const { locale, service: slug } = await params;
  enterLocale(locale);
  const service = serviceBySlug(slug);
  if (!service) notFound();

  const t = await getTranslations();
  const content = serviceContent(service, locale);
  const path = `/services/${slug}`;
  const article = getSortedPostsData().find((post) => post.slug === service.article);
  const others = SERVICES.filter((other) => other.slug !== slug);
  const tracking = `service_${slug}`;

  return (
    <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
      <JsonLd
        data={serviceNode(locale, {
          path,
          name: content.name,
          description: content.metaDescription,
          price: service.price,
        })}
      />
      <JsonLd data={faqPage(content.faq)} />
      <JsonLd
        data={breadcrumbs(locale, [
          { name: t("meta.home"), path: "/" },
          { name: t("navigation.services"), path: "/services" },
          { name: content.name, path },
        ])}
      />

      <div className={COLUMNS}>
        <header className="min-w-0 lg:col-start-1 lg:row-start-1">
          <Link
            href="/services"
            className="inline-flex min-h-8 items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-ink-faint transition-colors duration-200 hover:text-ink"
          >
            <span aria-hidden="true">←</span>
            {t("servicePage.back")}
          </Link>
          <p className="mt-6 flex items-center gap-3 font-mono text-[0.68rem] uppercase tracking-[0.18em] text-ink-faint">
            <span aria-hidden="true" className="h-2 w-2 shrink-0 bg-accent-2" />
            {content.name}
          </p>
          <h1 className={TITLE_PAGE + " mt-4 max-w-[26ch] text-ink"}>{content.title}</h1>
          <p className="mt-6 max-w-[64ch] text-lg leading-relaxed text-ink-muted">{content.lede}</p>
        </header>

        {/* Right after the title and its lede on a phone, as on the home page. A button
            under the title used to lead down to it, about eight screens on the
            PrestaShop 9 page. */}
        <aside
          id="check"
          className="mt-10 scroll-mt-2 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0"
        >
          <div className="lg:sticky lg:top-16">
            <StoreCheck location={tracking} />
          </div>
        </aside>

        <div className="min-w-0 lg:col-start-1 lg:row-start-2">
          <dl className="mt-10 grid grid-cols-1 gap-px border border-hairline bg-hairline sm:grid-cols-3">
            {content.facts.map((fact) => (
              <div key={fact.label} className="bg-surface p-5">
                <dt className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-ink-faint">
                  {fact.label}
                </dt>
                <dd className="mt-1.5 text-base font-medium leading-snug text-ink">{fact.value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-12 space-y-14">
            <div className="prose max-w-none prose-headings:font-medium [&>section:first-child>h2]:mt-0">
              {content.sections.map((section) => (
                <section key={section.id} id={section.id} className="scroll-mt-6">
                  <h2>{section.title}</h2>
                  {section.blocks.map((block, index) => (
                    <ContentBlock key={index} block={block} />
                  ))}
                </section>
              ))}
            </div>

            {service.reviews.length > 0 && (
              <section>
                <h2 className={H2}>{t("servicePage.reviewTitle")}</h2>
                <div className="mt-6 space-y-5">
                  {reviewsById(service.reviews).map((review) => (
                    <ReviewCard key={review.id} review={review} locale={locale} />
                  ))}
                </div>
              </section>
            )}

            <section>
              <h2 className={H2}>{t("servicePage.faqTitle")}</h2>
              <FaqList entries={content.faq} className="mt-6" />
            </section>

            {article && (
              <section>
                <h2 className={H2}>{t("servicePage.articleTitle")}</h2>
                <p className="mt-4 text-base leading-relaxed text-ink-muted">
                  {t("servicePage.articleBody")}
                </p>
                <p className="mt-3">
                  <Link
                    href={`/blog/${article.slug}`}
                    hrefLang="en"
                    lang={POST_LANG}
                    className="font-display text-lg font-medium text-accent underline decoration-control underline-offset-4 transition-colors duration-200 hover:text-ink"
                  >
                    {article.frontmatter.title}
                  </Link>
                </p>
              </section>
            )}

            {service.checkedOn && content.sources.length > 0 && (
              <section>
                <h2 className={H2}>{t("servicePage.sourcesTitle")}</h2>
                <p className="mt-4 text-sm text-ink-muted">
                  {t("servicePage.checkedOn", {
                    date: new Date(service.checkedOn).toLocaleDateString(locale, {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                      timeZone: "UTC",
                    }),
                  })}
                </p>
                <ul className="mt-3 space-y-2">
                  {content.sources.map((source) => (
                    <li key={source.href} className="text-sm leading-relaxed">
                      <a
                        href={source.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-accent underline decoration-control underline-offset-4 transition-colors duration-200 hover:text-ink"
                      >
                        {source.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>
      </div>

      <nav aria-labelledby="other-services" className="mt-20 border-t border-hairline-strong pt-8">
        <h2 id="other-services" className="font-display text-xl font-medium tracking-tight text-ink">
          {t("servicePage.othersTitle")}
        </h2>
        <ul className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {others.map((other) => {
            const { name, price } = serviceContent(other, locale);
            return (
              <li
                key={other.slug}
                className="group relative border border-hairline bg-surface p-5 transition-colors duration-200 hover:border-accent"
              >
                <Link
                  href={`/services/${other.slug}`}
                  className="font-display text-base font-medium leading-snug text-ink after:absolute after:inset-0 after:content-['']"
                >
                  {name}
                </Link>
                <p className="mt-1.5 text-sm text-ink-muted">{price}</p>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
