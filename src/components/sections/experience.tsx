import { getTranslations } from "next-intl/server";
import { ExperienceTimeline } from "@/components/sections/experience-timeline";
import type { AppLocale } from "@/i18n/routing";
import { getExperiences } from "@/lib/content";

type ExperienceProps = {
  locale: AppLocale;
};

export async function Experience({ locale }: ExperienceProps) {
  const [t, experiences] = await Promise.all([
    getTranslations("Experience"),
    getExperiences(),
  ]);

  return (
    <section
      id="experience"
      className="mx-auto max-w-6xl scroll-mt-28 px-4 py-20 sm:px-6 sm:py-24"
    >
      <div className="mb-10 space-y-2.5">
        <span className="text-gold-text font-mono text-xs tracking-[0.12em] uppercase">
          {t("eyebrow")}
        </span>
        <h2 className="font-display text-foreground text-3xl font-extrabold tracking-[-0.02em] sm:text-4xl">
          {t("heading")}
        </h2>
        <p className="text-muted max-w-[60ch] text-sm leading-relaxed sm:text-base">
          {t("subtitle")}
        </p>
      </div>

      <ExperienceTimeline items={experiences} locale={locale} />
    </section>
  );
}
