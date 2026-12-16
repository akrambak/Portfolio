import { notFound } from "next/navigation";
import { site } from "@/config/site";
import { serviceBySlug, serviceContent } from "@/content/services";
import type { Locale } from "@/i18n/config";
import { OG_SIZE, renderPlate } from "@/lib/seo/ogPlate";

export const alt = `${site.name} — Freelance PrestaShop developer`;
export const size = OG_SIZE;
export const contentType = "image/png";

/** The service's own promise and price: these links get sent to store owners directly. */
export default async function ServiceImage({
  params,
}: {
  params: Promise<{ locale: Locale; service: string }>;
}) {
  const { locale, service: slug } = await params;
  const service = serviceBySlug(slug);
  if (!service) notFound();
  const content = serviceContent(service, locale);

  return renderPlate({
    kicker: content.name,
    before: content.title,
    footer: content.price,
    figure: `${site.name} · bak-dev.com`,
    compact: true,
  });
}
