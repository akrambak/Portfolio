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
        {/* No top padding: the pill's frame starts on the form card's top edge, and the
            figures below end clear of the cookie strip on a 1280 x 720 window. */}
        <div className="lg:col-start-1 lg:row-start-1">
          <StatusPill label={t("hero.status")} detail={t("hero.available")} />

          {/*
            Three even lines at every width, the accent phrase ending the second, so the
            headline can be the largest type on the site: 56 px from 1280 px wide, 48 px
            from 640 px, where a section title is 36 px (ui/type.ts). On a phone the size
            follows the width so the longest line, "et plus simple à gérer.", still fits
            on one: 33 px from 375 px, 27.7 px at 320 px (974 px wide at 100 px, plus a
            margin). The spaces between the lines matter: a crawler that ignores CSS
            reads them as one sentence.
          */}
          <h1 className="mt-5 font-display text-[clamp(1.625rem,9.9vw_-_0.25rem,2.0625rem)] font-medium leading-[1.08] tracking-[-0.035em] text-ink sm:mt-8 sm:text-[3rem] xl:text-[3.5rem]">
            <span className="block">{t("hero.line1")}</span>{" "}
            <span className="block">
              {t("hero.line2")}{" "}
              <span className="relative inline-block text-accent">
                {t("hero.emphasis")}
                <AccentUnderline
                  className="absolute -bottom-[0.1em] left-0 h-[0.1em] w-full"
                  delay={0.4}
                />
              </span>
            </span>{" "}
            <span className="block">{t("hero.line3")}</span>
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

        {/* Rows on a phone, columns from there up. On a wide screen they follow the
            claim, one row gap under it, rather than sinking to the foot of the form
            column: pinned there, they sat 157 px below the claim, where a short laptop
            screen ends and the cookie strip lies. */}
        <dl className="grid grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-3 lg:col-start-1 lg:row-start-2 lg:self-start">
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
