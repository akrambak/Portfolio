import { PRICES } from "@/config/prices";
import { activeSocials, configured, site } from "@/config/site";
import type { Locale } from "@/i18n/config";
import { formatEuro } from "@/i18n/copy";
import { localizedUrl } from "./metadata";

/**
 * schema.org builders. Every node has a stable `@id`, so a page can reference the
 * Person and the business declared once in the layout instead of repeating them,
 * and Google stitches the graph together across pages.
 */

export const ids = {
  person: `${site.url}/#person`,
  business: `${site.url}/#business`,
  website: `${site.url}/#website`,
} as const;

const KNOWS_ABOUT = [
  "PrestaShop",
  "PrestaShop 9",
  "PrestaShop modules",
  "Magento",
  "E-commerce",
  "General Product Safety Regulation (GPSR)",
  "AI agents",
  "Claude",
  "PHP",
  "Laravel",
  "Flutter",
];

/** Remote work, clients anywhere. Plain text is what schema.org allows for this. */
const AREA_SERVED = "Worldwide";

/** Person + ProfessionalService + WebSite, rendered once in the locale layout. */
export function siteGraph(locale: Locale, t: { jobTitle: string; description: string }) {
  const sameAs = activeSocials().map((social) => social.href);

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": ids.person,
        name: site.name,
        url: site.url,
        jobTitle: t.jobTitle,
        knowsAbout: KNOWS_ABOUT,
        knowsLanguage: ["en", "fr"],
        ...(configured(site.email) ? { email: `mailto:${site.email}` } : {}),
        ...(site.phone ? { telephone: site.phone.href } : {}),
        ...(sameAs.length > 0 ? { sameAs } : {}),
        worksFor: { "@id": ids.business },
      },
      {
        "@type": "ProfessionalService",
        "@id": ids.business,
        name: site.name,
        url: site.url,
        description: t.description,
        founder: { "@id": ids.person },
        image: `${site.url}/opengraph-image`,
        areaServed: AREA_SERVED,
        availableLanguage: ["English", "French"],
        priceRange: `${locale === "fr" ? "À partir de" : "From"} ${formatEuro(locale, PRICES.upgrade)}`,
        ...(configured(site.email) ? { email: site.email } : {}),
        ...(site.phone ? { telephone: site.phone.href } : {}),
        ...(sameAs.length > 0 ? { sameAs } : {}),
      },
      {
        "@type": "WebSite",
        "@id": ids.website,
        url: site.url,
        name: site.name,
        inLanguage: locale,
        publisher: { "@id": ids.person },
      },
    ],
  };
}

export function breadcrumbs(locale: Locale, trail: Array<{ name: string; path: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: localizedUrl(locale, crumb.path),
    })),
  };
}

export function faqPage(entries: Array<{ q: string; a: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: entries.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };
}

interface ServiceNode {
  /** Locale-free path of the service's own page. */
  path: string;
  name: string;
  description: string;
  /** Null when the price is only known after the free check: no price is published then. */
  price: { min: number; max?: number } | null;
}

/**
 * One service, as its own page describes it. "From €350" is a minimum without a maximum:
 * stating a maximum would be inventing a price the page does not promise.
 */
export function service(locale: Locale, { path, name, description, price }: ServiceNode) {
  const url = localizedUrl(locale, path);
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${url}#service`,
    name,
    description,
    url,
    provider: { "@id": ids.business },
    areaServed: AREA_SERVED,
    ...(price
      ? {
          offers: {
            "@type": "Offer",
            url,
            priceSpecification: {
              "@type": "PriceSpecification",
              priceCurrency: "EUR",
              minPrice: price.min,
              ...(price.max ? { maxPrice: price.max } : {}),
            },
          },
        }
      : {}),
  };
}

/** The list on /services. Each entry points at the node its own page declares. */
export function serviceList(
  locale: Locale,
  path: string,
  name: string,
  services: Array<Pick<ServiceNode, "path" | "name">>,
) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    url: localizedUrl(locale, path),
    itemListElement: services.map((entry, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: entry.name,
      url: localizedUrl(locale, entry.path),
    })),
  };
}

export function blogPosting(post: {
  slug: string;
  title: string;
  description: string;
  datePublished: string;
  tags?: string[];
}) {
  const url = localizedUrl("en", `/blog/${post.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    mainEntityOfPage: url,
    url,
    headline: post.title,
    description: post.description,
    datePublished: post.datePublished,
    dateModified: post.datePublished,
    // The posts are written in English; the /fr route only translates the chrome.
    inLanguage: "en",
    image: `${url}/opengraph-image`,
    keywords: post.tags?.join(", "),
    author: { "@id": ids.person },
    publisher: { "@id": ids.person },
  };
}

export function collectionPage(
  locale: Locale,
  path: string,
  name: string,
  items: Array<{ name: string; description: string; url?: string }>,
) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name,
    url: localizedUrl(locale, path),
    author: { "@id": ids.person },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: items.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        item: {
          "@type": "CreativeWork",
          name: item.name,
          description: item.description,
          ...(item.url ? { url: item.url } : {}),
          creator: { "@id": ids.person },
        },
      })),
    },
  };
}
