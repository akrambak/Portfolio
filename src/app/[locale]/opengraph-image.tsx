import { getTranslations } from "next-intl/server";
import { site } from "@/config/site";
import { routing } from "@/i18n/routing";
import type { Locale } from "@/i18n/config";
import { OG_SIZE, renderPlate } from "@/lib/seo/ogPlate";

export const alt = `${site.name} — Freelance PrestaShop developer`;
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

/** The site card, in the language of the page that is being shared. */
export default async function OpenGraphImage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale });

  return renderPlate({
    kicker: `${site.name} · ${t("meta.jobTitle")}`,
    before: t("hero.lineA"),
    emphasis: t("hero.emphasis"),
    after: t("hero.lineB"),
    footer: t("meta.shareCard"),
    figure: "bak-dev.com",
  });
}
