import type { Metadata } from "next";
import { enterLocale } from "@/i18n/server";
import type { Locale } from "@/i18n/config";
import { LegalDocument } from "@/components/legal/LegalDocument";
import { pageMetadata } from "@/lib/seo/metadata";
import { COPILOT_PRIVACY, COPILOT_PRIVACY_UPDATED } from "@/content/copilotPrivacy";
import { finishAll } from "@/i18n/copy";

type PageProps = { params: Promise<{ locale: Locale }> };

/** The privacy policy URL registered with LinkedIn, Meta and X for Social Media CoPilot. */
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  enterLocale(locale);
  const content = finishAll(locale, COPILOT_PRIVACY[locale]);
  return pageMetadata({
    locale,
    path: "/privacy/social-media-copilot",
    title: `${content.eyebrow} — ${content.title}`,
    description: content.lede,
  });
}

export default async function CopilotPrivacyPage({ params }: PageProps) {
  const { locale } = await params;
  enterLocale(locale);

  return (
    <LegalDocument
      locale={locale}
      content={finishAll(locale, COPILOT_PRIVACY[locale])}
      updated={COPILOT_PRIVACY_UPDATED}
    />
  );
}
