import type { Locale } from "@/i18n/config";
import { finishAll } from "@/i18n/copy";
import { gpsr } from "./gpsr";
import { prestashop9 } from "./prestashop-9";
import { prestashopAi } from "./prestashop-ai";
import { prestashopModules } from "./prestashop-modules";
import type { Service, ServiceContent } from "./types";

export type { Service, ServiceBlock, ServiceContent, ServiceSection } from "./types";

/** In the order they are shown everywhere: the most common need first. */
export const SERVICES: readonly Service[] = [
  prestashop9,
  prestashopAi,
  gpsr,
  prestashopModules,
];

export function serviceBySlug(slug: string): Service | undefined {
  return SERVICES.find((service) => service.slug === slug);
}

/** The page's copy, ready to show: prices filled in, French spacing done. */
export function serviceContent(service: Service, locale: Locale): ServiceContent {
  return finishAll(locale, service.content[locale]);
}
