import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { enterLocale } from "@/i18n/server";
import type { Locale } from "@/i18n/config";
import { Link } from "@/i18n/navigation";
import { pageMetadata } from "@/lib/seo/metadata";
import { ContactRouter } from "@/components/contact/ContactRouter";
import { PageHeader } from "@/components/ui/PageHeader";
import { activeSocials, configured, site } from "@/config/site";

type PageProps = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale });
  return pageMetadata({
    locale,
    path: "/contact",
    title: t("contactPage.metaTitle"),
    description: t("contactPage.lede"),
  });
}

export default async function ContactPage({ params }: PageProps) {
  const { locale } = await params;
  enterLocale(locale);
  const t = await getTranslations();

  return (
    <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
      <PageHeader
        eyebrow={t("contactPage.eyebrow")}
        title={t("contactPage.title")}
        lede={t("contactPage.lede")}
      />

      <p className="-mt-6 mb-12 max-w-[62ch] border-l-2 border-accent-2 pl-5 text-base leading-relaxed text-ink">
        {t.rich("contactPage.checkNote", {
          link: (chunks) => (
            <Link
              href="/#check"
              data-track="go_to_check"
              data-track-location="contact"
              className="text-accent underline decoration-hairline-strong underline-offset-4 transition-colors duration-200 hover:text-ink"
            >
              {chunks}
            </Link>
          ),
        })}
      </p>

      {/*
        The router owns its own two-column grid, so there is no longer a page-level branch that
        can render an empty half. The `configured()` guards move down into the title block
        rather than disappearing — site.ts still decides what is real enough to show.
      */}
      <ContactRouter
        siteName={site.name}
        email={configured(site.email) ? site.email : null}
        phone={site.phone}
        location={site.location?.[locale] ?? null}
        socials={activeSocials()}
        calendly={configured(site.links.calendly) ? site.links.calendly : null}
      />
    </div>
  );
}
