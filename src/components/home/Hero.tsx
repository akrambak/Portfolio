import { useTranslations } from "next-intl";
import { StoreCheck } from "@/components/check/StoreCheck";
import { AccentUnderline } from "@/components/motion/AccentUnderline";
import { StatusPill } from "@/components/StatusPill";
import { configured, site } from "@/config/site";
import { maltFigures } from "@/content/reviews";
import type { Locale } from "@/i18n/config";

/**
 * What I do, the form to ask for it, and three reasons to believe it.
 *
 * Nothing here waits for an animation or for JavaScript to become visible: this is the
 * first screen, often on a phone in a shop, and every second it stays blank loses people.
 * Only the ruled line under the accent phrase draws itself.
 */
export function Hero({ locale }: { locale: Locale }) {
  const t = useTranslations();
  const { rating, count } = maltFigures(locale);

  const ratingLabel = t("proof.rating", { count });
  const proof = [
    { key: "stores", value: String(site.storesWorkedOn), label: t("proof.stores") },
    {
      key: "rating",
      value: `${rating}/5`,
      label: configured(site.links.malt) ? (
        <a
          href={site.links.malt}
          target="_blank"
          rel="noopener noreferrer"
          className="underline decoration-hairline-strong underline-offset-4 hover:text-ink"
        >
          {ratingLabel}
        </a>
      ) : (
        ratingLabel
      ),
    },
    { key: "reply", value: t("proof.replyValue"), label: t("proof.reply") },
  ];

  return (
    <section className="mx-auto max-w-6xl px-5 pb-14 pt-6 sm:px-8 sm:pb-24 sm:pt-14">
      {/* Source order is the phone's order: the claim, the form, then the proof. */}
      <div className="grid grid-cols-1 gap-x-16 gap-y-8 sm:gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,25rem)] lg:grid-rows-[auto_1fr]">
        <div className="lg:col-start-1 lg:row-start-1 lg:pt-6">
          <StatusPill label={t("hero.status")} detail={t("hero.available")} />

          <h1 className="mt-5 font-display text-[clamp(1.6rem,8.4vw,2.1rem)] font-medium leading-[1.1] tracking-[-0.035em] text-ink sm:mt-8 sm:text-[clamp(2.1rem,4vw,2.9rem)]">
            {/* The spaces matter: a crawler that ignores CSS reads these as one line.
                On a phone the first line cannot hold "Votre boutique PrestaShop," and
                breaks anyway, so it is left inline there: the accent phrase joins the
                end of it, three lines instead of four. The size follows the width there,
                so the longest of those lines, "PrestaShop, à jour", fits from 320 px. */}
            <span className="sm:block">{t("hero.lineA")}</span>{" "}
            <span className="relative inline-block text-accent">
              {t("hero.emphasis")}
              <AccentUnderline
                className="absolute -bottom-[0.1em] left-0 h-[0.1em] w-full"
                delay={0.4}
              />
            </span>{" "}
            <span className="block">{t("hero.lineB")}</span>
          </h1>

          {/* On a phone, the offer alone: the services the full sentence lists are the
              four cards right after the form, and six lines of them pushed the form's
              button below the first screen. */}
          <p className="mt-5 max-w-[54ch] border-l border-hairline-strong pl-4 text-base leading-relaxed text-ink-muted sm:mt-7 sm:pl-5 sm:text-lg">
            <span className="sm:hidden">{t("hero.ledeShort")}</span>{" "}
            <span className="hidden sm:inline">{t("hero.lede")}</span>
          </p>
        </div>

        <div
          id="check"
          className="scroll-mt-16 lg:col-start-2 lg:row-span-2 lg:row-start-1"
        >
          <StoreCheck location="hero" />
        </div>

        {/* Rows on a phone, columns from there up. */}
        <dl className="grid grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-3 lg:col-start-1 lg:row-start-2 lg:self-end lg:pb-2">
          {proof.map((item) => (
            <div
              key={item.key}
              className="flex items-baseline gap-4 border-t border-hairline-strong pt-3 sm:flex-col sm:gap-1.5 sm:pt-4"
            >
              <dt className="order-2 text-sm leading-snug text-ink-muted">{item.label}</dt>
              <dd className="w-[5.5rem] shrink-0 font-display text-2xl font-medium tracking-[-0.03em] text-ink sm:w-auto sm:text-3xl">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
