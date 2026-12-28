import { useTranslations } from "next-intl";
import { RevealGroup, RevealItem } from "@/components/motion/Reveal";
import { SectionHeader } from "@/components/ui/SectionHeader";

const STEPS = ["one", "two", "three", "four"] as const;

/** From the store's address to the live store, in four steps. */
export function HowItWorks({ figure }: { figure?: number }) {
  const t = useTranslations("steps");

  return (
    <>
      <SectionHeader figure={figure} eyebrow={t("eyebrow")} title={t("title")} />
      <RevealGroup as="ol" className="grid grid-cols-1 gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((key, index) => (
          <RevealItem key={key} as="li" className="border-t border-emphasis pt-5">
            <p aria-hidden="true" className="font-mono text-sm text-accent-2">
              {index + 1}
            </p>
            <h3 className="mt-2 font-display text-lg font-medium leading-snug tracking-tight text-ink">
              {t(`${key}.title`)}
            </h3>
            <p className="mt-2 text-base leading-relaxed text-ink-muted">{t(`${key}.body`)}</p>
          </RevealItem>
        ))}
      </RevealGroup>
    </>
  );
}
