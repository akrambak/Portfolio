import type { Metadata } from "next";
import { enterLocale } from "@/i18n/server";
import type { Locale } from "@/i18n/config";
import { LegalDocument } from "@/components/legal/LegalDocument";
import { pageMetadata } from "@/lib/seo/metadata";
import { PRIVACY, PRIVACY_UPDATED } from "@/content/privacy";

type PageProps = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  enterLocale(locale);
  const content = PRIVACY[locale];
  return pageMetadata({
    locale,
    path: "/privacy",
    title: content.title,
    description: content.lede,
  });
}

export default async function PrivacyPage({ params }: PageProps) {
  const { locale } = await params;
  enterLocale(locale);

  return <LegalDocument locale={locale} content={PRIVACY[locale]} updated={PRIVACY_UPDATED} />;
}
