import { setRequestLocale } from "next-intl/server";
import { About } from "@/components/sections/about";
import { Certifications } from "@/components/sections/certifications";
import { Contact } from "@/components/sections/contact";
import { Experience } from "@/components/sections/experience";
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

  return (
    <div>
      <Hero locale={typedLocale} />
      <SelectedWorks locale={typedLocale} />
      <About locale={typedLocale} />
      <Experience locale={typedLocale} />
      <Certifications locale={typedLocale} />
      <Contact locale={typedLocale} />
    </div>
  );
}
