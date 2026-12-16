import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { enterLocale } from "@/i18n/server";
import type { Locale } from "@/i18n/config";
import { SERVICES, serviceContent } from "@/content/services";
import { pageMetadata } from "@/lib/seo/metadata";
import { breadcrumbs, faqPage, serviceList } from "@/lib/seo/schema";
import { JsonLd } from "@/components/seo/JsonLd";
import { CheckSection } from "@/components/check/CheckSection";
import { FaqList } from "@/components/services/FaqList";
import { HowItWorks } from "@/components/services/HowItWorks";
import { ServiceCards } from "@/components/services/ServiceCards";
import { PageHeader } from "@/components/ui/PageHeader";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ArrowRight, CTALink } from "@/components/ui/CTALink";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/Reveal";

const MORE = ["bugs", "monthly", "magento", "apps"] as const;
const FAQ = ["free", "access", "price", "who", "code", "where", "nda", "refuse"] as const;

type PageProps = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "servicesPage" });
  return pageMetadata({
    locale,
    path: "/services",
    title: t("metaTitle"),
    description: t("metaDescription"),
  });
}

export default async function ServicesPage({ params }: PageProps) {
  const { locale } = await params;
  enterLocale(locale);
  const t = await getTranslations();

  const faq = FAQ.map((key) => ({
    q: t(`servicesPage.faq.${key}.q`),
    a: t(`servicesPage.faq.${key}.a`),
  }));

  return (
    <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
      <JsonLd
        data={serviceList(
          locale,
          "/services",
          t("servicesPage.metaTitle"),
          SERVICES.map((service) => ({
            path: `/services/${service.slug}`,
            name: serviceContent(service, locale).name,
          })),
        )}
      />
      <JsonLd data={faqPage(faq)} />
      <JsonLd
        data={breadcrumbs(locale, [
          { name: t("meta.home"), path: "/" },
          { name: t("navigation.services"), path: "/services" },
        ])}
      />

      <PageHeader
        eyebrow={t("servicesPage.eyebrow")}
        title={t("servicesPage.title")}
        lede={t("servicesPage.lede")}
      />
      <div className="-mt-6 mb-16">
        <CTALink href="#check" trackId="go_to_check" trackLocation="services_header">
          {t("servicePage.check")}
          <ArrowRight />
        </CTALink>
      </div>

      <section className="mb-20">
        <h2 className="mb-8 font-display text-2xl font-medium tracking-[-0.02em] text-ink sm:text-3xl">
          {t("servicesPage.listTitle")}
        </h2>
        <ServiceCards locale={locale} location="services" />
      </section>

      <section className="mb-20">
        <h2 className="mb-8 font-display text-2xl font-medium tracking-[-0.02em] text-ink sm:text-3xl">
          {t("servicesPage.moreTitle")}
        </h2>
        <RevealGroup as="ul" className="grid grid-cols-1 gap-x-12 gap-y-8 sm:grid-cols-2">
          {MORE.map((key) => (
            <RevealItem key={key} as="li" className="border-t border-hairline-strong pt-5">
              <h3 className="font-display text-lg font-medium tracking-tight text-ink">
                {t(`servicesPage.more.${key}.title`)}
              </h3>
              <p className="mt-2 max-w-[56ch] text-base leading-relaxed text-ink-muted">
                {t(`servicesPage.more.${key}.body`)}
              </p>
            </RevealItem>
          ))}
        </RevealGroup>
        <Reveal className="mt-8">
          <CTALink
            href="/contact"
            variant="ghost"
            trackId="other_need"
            trackLocation="services_more"
          >
            {t("useCases.otherCta")}
            <ArrowRight />
          </CTALink>
        </Reveal>
      </section>

      <section className="mb-20">
        <HowItWorks />
      </section>

      <section className="mb-20">
        <SectionHeader title={t("servicesPage.faqTitle")} />
        <FaqList entries={faq} className="lg:grid-cols-2" />
      </section>

      <CheckSection id="check" location="services_closing" />
    </div>
  );
}
