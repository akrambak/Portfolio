import { useTranslations } from "next-intl";
import { RevealGroup, RevealItem } from "@/components/motion/Reveal";
import { SectionHeader } from "@/components/ui/SectionHeader";

const STEPS = ["one", "two", "three", "four"] as const;

/**
 * Where each phase of the work starts, and how many steps it covers: the first three
 * commit the visitor to nothing, the last waits for their yes. Both restate what the
 * steps already say ("Rien ne commence avant votre accord").
 */
const PHASES: Partial<Record<(typeof STEPS)[number], { key: "before" | "after"; span: 3 | 1 }>> =
  {
    one: { key: "before", span: 3 },
    four: { key: "after", span: 1 },
  };

/**
 * Where the line runs on phones and tablets, from the text column: the centre of the box,
 * which is the 2.75 rem gutter less half the 1.75 rem box, plus half the 1 px line. In rem
 * like the box and the gutter, so the line stays on the boxes at any browser text size.
 */
const RAIL = "-left-[calc(1.875rem+0.5px)]";

/**
 * From the store's address to the live store, in four steps drawn as one line, with a
 * bracket over the steps that commit the visitor to nothing and one over the step that
 * waits for their yes. The line runs across from 1024 px and down on phones and tablets,
 * where four columns would leave each step a few words wide. It is drawn with borders,
 * which stay visible in forced colours (Windows contrast themes); filled 1 px boxes did not.
 */
export function HowItWorks({ figure }: { figure?: number }) {
  const t = useTranslations("steps");

  return (
    <>
      <SectionHeader figure={figure} eyebrow={t("eyebrow")} title={t("title")} />
      <RevealGroup as="ol" className="grid grid-cols-1 gap-y-8 lg:grid-cols-4 lg:gap-x-8 lg:pt-16">
        {STEPS.map((key, index) => {
          const phase = PHASES[key];
          const last = index === STEPS.length - 1;
          return (
            <RevealItem key={key} as="li" className="relative pl-11 lg:pl-0">
              {phase && (
                // On a phone, a caption over the phase's first step, in the text column. From
                // 1024 px it lifts above the line, spans the phase's columns (each gap is
                // 2 rem) and stands on a bracket. The same words at every width, so what is
                // seen is what is read out: the step-4 caption takes two lines there, so the
                // list has 4 rem above it, and both captions stand on their brackets' level.
                <p
                  className={
                    "relative mb-2 text-balance font-mono text-xs uppercase tracking-[0.16em] text-accent-2 lg:absolute lg:bottom-full lg:left-0 lg:mb-3 lg:text-center " +
                    (phase.span === 3 ? "lg:w-[calc(300%+4rem)]" : "lg:w-full")
                  }
                >
                  {t(phase.key)}
                  <span
                    aria-hidden="true"
                    className="mt-1.5 hidden h-2 border-x border-t border-accent-2 lg:block"
                  />
                  {/* The line from the step before runs on past the caption to this box. */}
                  {index > 0 && (
                    <span
                      aria-hidden="true"
                      className={"absolute -bottom-2 top-0 w-0 border-l border-emphasis lg:hidden " + RAIL}
                    />
                  )}
                </p>
              )}

              <div className="relative max-w-xl lg:max-w-none">
                {/* The numeral is drawn. The list shows no markers, so the title says the
                    number to screen readers. */}
                <div
                  aria-hidden="true"
                  className="absolute -left-11 top-0 lg:static lg:flex lg:items-center"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center border border-emphasis font-mono text-sm text-accent-2">
                    {index + 1}
                  </span>
                  {/* Across the gap too, so the four boxes sit on one line. */}
                  {!last && (
                    <span className="hidden h-0 flex-1 border-t border-emphasis lg:-mr-8 lg:block" />
                  )}
                </div>
                {!last && (
                  <span
                    aria-hidden="true"
                    className={"absolute -bottom-8 top-7 w-0 border-l border-emphasis lg:hidden " + RAIL}
                  />
                )}
                <h3 className="pt-0.5 font-display text-lg font-medium leading-snug tracking-tight text-ink lg:mt-4 lg:pt-0">
                  <span className="sr-only">{index + 1}. </span>
                  {t(`${key}.title`)}
                </h3>
                <p className="mt-2 text-base leading-relaxed text-ink-muted">{t(`${key}.body`)}</p>
              </div>
            </RevealItem>
          );
        })}
      </RevealGroup>
    </>
  );
}
