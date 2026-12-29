import type { Metadata } from "next";
import { enterLocale } from "@/i18n/server";
import type { Locale } from "@/i18n/config";
import { LegalDocument } from "@/components/legal/LegalDocument";
import { pageMetadata } from "@/lib/seo/metadata";
import { PRIVACY, PRIVACY_UPDATED } from "@/content/privacy";
import { finishAll } from "@/i18n/copy";

type PageProps = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  enterLocale(locale);
  const content = finishAll(locale, PRIVACY[locale]);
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

  // Through the same finishing as the rest of the copy: French no-break spaces, typographic
  // apostrophes, whole words.
  return (
    <LegalDocument
      locale={locale}
      content={finishAll(locale, PRIVACY[locale])}
      updated={PRIVACY_UPDATED}
    />
  );
}
