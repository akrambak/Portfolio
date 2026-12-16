import type { Locale } from "@/i18n/config";
import { ContentBlock } from "@/components/content/ContentBlock";
import { PageHeader } from "@/components/ui/PageHeader";
import { configured, site } from "@/config/site";
import type { PrivacyContent } from "@/content/privacy";

interface LegalDocumentProps {
  locale: Locale;
  content: PrivacyContent;
  /** ISO date, shown under the title. */
  updated: string;
}

/**
 * A privacy policy page body: title block, last-updated line, then each section.
 * The controller section also shows site.legal's postal address and host once set.
 */
export function LegalDocument({ locale, content, updated }: LegalDocumentProps) {
  const updatedLabel = new Date(updated).toLocaleDateString(locale, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="mx-auto max-w-4xl px-5 py-16 sm:px-8 sm:py-20">
      <PageHeader eyebrow={content.eyebrow} title={content.title} lede={content.lede} />

      <p className="-mt-8 mb-12 font-mono text-xs uppercase tracking-[0.14em] text-ink-faint">
        {content.updatedLabel} · <time dateTime={updated}>{updatedLabel}</time>
      </p>

      <div className="prose max-w-none">
        {content.sections.map((section) => (
          <section key={section.id} id={section.id} className="scroll-mt-20">
            <h2>{section.title}</h2>
            {section.blocks.map((block, index) => (
              <ContentBlock key={index} block={block} />
            ))}
            {section.id === "controller" && (
              <>
                {configured(site.legal.postalAddress) && (
                  <p>
                    {content.controllerAddress}: {site.legal.postalAddress}
                  </p>
                )}
                {configured(site.legal.hosting) && (
                  <p>
                    {content.hostingLabel}: {site.legal.hosting}
                  </p>
                )}
              </>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
