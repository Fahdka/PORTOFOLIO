import { getTranslations, setRequestLocale } from "next-intl/server";
import { FoundationControls } from "@/components/ui/foundation-controls";

type HomePageProps = {
  params: Promise<{ locale: string }>;
};

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("Foundation");

  return (
    <main className="bg-canvas text-foreground flex min-h-screen items-center justify-center p-6">
      <div className="border-border-subtle bg-surface flex w-full max-w-md flex-col items-center gap-6 rounded-2xl border p-8 text-center">
        <div className="flex flex-col items-center gap-2">
          <span className="border-border-subtle text-gold-text inline-flex items-center rounded-full border px-3 py-1 font-mono text-xs tracking-wider uppercase">
            {t("role")}
          </span>
          <h1 className="font-display text-2xl font-bold tracking-tight">
            {t("name")}
          </h1>
          <p className="text-muted text-sm">{t("milestoneNote")}</p>
        </div>

        <div className="border-border-subtle bg-canvas flex items-center gap-2 rounded-full border px-4 py-1.5 font-mono text-xs">
          <span className="text-muted">{t("activeLocaleLabel")}:</span>
          <span className="text-gold-text font-medium">
            {locale.toUpperCase()}
          </span>
        </div>

        <FoundationControls />
      </div>
    </main>
  );
}
