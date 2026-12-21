import { getTranslations, setRequestLocale } from "next-intl/server";
import { Hero } from "@/components/sections/hero";
import { SelectedWorks } from "@/components/sections/selected-works";
import type { AppLocale } from "@/i18n/routing";

type HomePageProps = {
  params: Promise<{ locale: string }>;
};

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const typedLocale = locale as AppLocale;

  const tPlaceholder = await getTranslations("HomePlaceholders");

  const placeholders = [
    {
      id: "about",
      eyebrow: tPlaceholder("aboutEyebrow"),
      heading: tPlaceholder("aboutHeading"),
      body: tPlaceholder("aboutBody"),
    },
    {
      id: "certifications",
      eyebrow: tPlaceholder("certificationsEyebrow"),
      heading: tPlaceholder("certificationsHeading"),
      body: tPlaceholder("certificationsBody"),
    },
    {
      id: "contact",
      eyebrow: tPlaceholder("contactEyebrow"),
      heading: tPlaceholder("contactHeading"),
      body: tPlaceholder("contactBody"),
    },
  ] as const;

  return (
    <div>
      <Hero locale={typedLocale} />
      <SelectedWorks locale={typedLocale} />

      <div className="mx-auto max-w-6xl space-y-6 px-4 pb-24 sm:px-6">
        {placeholders.map((item) => (
          <section
            key={item.id}
            id={item.id}
            className="border-border-subtle bg-surface/65 scroll-mt-28 rounded-2xl border border-dashed p-6 backdrop-blur-sm sm:p-8"
          >
            <span className="text-gold-text font-mono text-xs tracking-[0.12em] uppercase">
              {item.eyebrow}
            </span>
            <h2 className="font-display text-foreground mt-2 text-xl font-bold tracking-tight">
              {item.heading}
            </h2>
            <p className="text-muted mt-2 max-w-[68ch] text-sm leading-relaxed">
              {item.body}
            </p>
          </section>
        ))}
      </div>
    </div>
  );
}
