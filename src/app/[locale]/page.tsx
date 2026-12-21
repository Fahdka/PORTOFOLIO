import { ArrowUpRight, Eye } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";

type HomePageProps = {
  params: Promise<{ locale: string }>;
};

const PALETTE_TOKENS = [
  {
    key: "canvas",
    swatchClass: "bg-canvas border border-border-strong",
    meta: "60%",
  },
  {
    key: "surface",
    swatchClass: "bg-surface border border-border-strong",
    meta: "Elevated",
  },
  {
    key: "blueAccent",
    swatchClass:
      "bg-gradient-to-br from-blue-start via-blue-mid to-blue-end border border-border-subtle",
    meta: "30%",
  },
  {
    key: "goldCore",
    swatchClass: "cta-luminous-gold gold-glow border border-gold-core/50",
    meta: "10%",
  },
] as const;

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("Showcase");

  return (
    <div className="mx-auto max-w-6xl space-y-20 px-4 pt-28 pb-24 sm:px-6 sm:pt-36">
      {/* Intro */}
      <section className="mx-auto flex max-w-3xl flex-col items-center gap-5 text-center">
        <span className="border-gold-core/40 bg-surface/80 gold-glow text-gold-text inline-flex items-center rounded-full border px-4 py-1.5 font-mono text-[11px] font-medium tracking-[0.1em]">
          {t("badge")}
        </span>

        <h1 className="font-display text-foreground text-4xl font-extrabold tracking-[-0.03em] sm:text-5xl">
          {t("title")}
        </h1>

        <p className="text-muted max-w-2xl text-base leading-relaxed sm:text-lg">
          {t("subtitle")}
        </p>

        <div className="border-border-subtle bg-surface/80 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 font-mono text-xs backdrop-blur-sm">
          <span className="text-muted">{t("activeLocaleLabel")}:</span>
          <span className="text-gold-text font-medium">
            {locale.toUpperCase()}
          </span>
        </div>
      </section>

      {/* Cursor Sandbox (#works anchor) */}
      <section id="works" className="scroll-mt-28 space-y-6">
        <div className="flex flex-col gap-2">
          <span className="text-gold-text font-mono text-xs tracking-wider uppercase">
            #works
          </span>
          <h2 className="font-display text-foreground text-2xl font-bold tracking-tight sm:text-3xl">
            {t("cursorSandbox.heading")}
          </h2>
          <p className="text-muted max-w-[68ch] text-sm leading-relaxed sm:text-base">
            {t("cursorSandbox.description")}
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <article
            tabIndex={0}
            data-cursor="case"
            className="border-border-subtle bg-surface/90 gold-border-shimmer focus-visible:ring-gold-bright group flex min-h-[220px] flex-col justify-between rounded-2xl border p-7 backdrop-blur-sm focus-visible:ring-2 focus-visible:outline-none"
          >
            <div className="flex items-center justify-between">
              <span className="text-gold-text font-mono text-xs tracking-wider">
                {t("cursorSandbox.caseIndex")}
              </span>
              <ArrowUpRight
                className="text-muted group-hover:text-gold-text h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </div>
            <div className="space-y-2 pt-8">
              <h3 className="font-display text-foreground text-xl font-bold">
                {t("cursorSandbox.caseTitle")}
              </h3>
              <p className="text-muted text-sm leading-relaxed">
                {t("cursorSandbox.caseBody")}
              </p>
            </div>
          </article>

          <article
            tabIndex={0}
            data-cursor="view"
            className="border-border-subtle bg-surface/90 gold-border-shimmer focus-visible:ring-gold-bright group flex min-h-[220px] flex-col justify-between rounded-2xl border p-7 backdrop-blur-sm focus-visible:ring-2 focus-visible:outline-none"
          >
            <div className="flex items-center justify-between">
              <span className="text-gold-text font-mono text-xs tracking-wider">
                {t("cursorSandbox.viewIndex")}
              </span>
              <Eye
                className="text-muted group-hover:text-gold-text h-4 w-4 transition-colors"
                aria-hidden="true"
              />
            </div>
            <div className="space-y-2 pt-8">
              <h3 className="font-display text-foreground text-xl font-bold">
                {t("cursorSandbox.viewTitle")}
              </h3>
              <p className="text-muted text-sm leading-relaxed">
                {t("cursorSandbox.viewBody")}
              </p>
            </div>
          </article>
        </div>
      </section>

      {/* Typography Specimen (#about anchor) */}
      <section
        id="about"
        className="border-border-subtle bg-surface/80 scroll-mt-28 space-y-8 rounded-2xl border p-6 backdrop-blur-sm sm:p-8"
      >
        <div className="flex flex-col gap-1.5">
          <span className="text-gold-text font-mono text-xs tracking-wider uppercase">
            #about
          </span>
          <h2 className="font-display text-foreground text-2xl font-bold tracking-tight">
            {t("typography.heading")}
          </h2>
        </div>

        <div className="divide-border-subtle space-y-6 divide-y">
          <div className="space-y-2 pb-6">
            <p className="text-muted font-mono text-xs">
              {t("typography.displayLabel")}
            </p>
            <p className="font-display text-foreground text-2xl font-extrabold tracking-[-0.03em] sm:text-4xl">
              {t("typography.displaySample")}
            </p>
          </div>

          <div className="space-y-2 pb-6">
            <p className="text-muted font-mono text-xs">
              {t("typography.bodyLabel")}
            </p>
            <p className="text-foreground/90 max-w-[68ch] text-base leading-[1.7]">
              {t("typography.bodySample")}
            </p>
          </div>

          <div className="space-y-2">
            <p className="text-muted font-mono text-xs">
              {t("typography.monoLabel")}
            </p>
            <p className="text-gold-text font-mono text-sm">
              {t("typography.monoSample")}
            </p>
          </div>
        </div>
      </section>

      {/* Palette Tokens (#certifications anchor) */}
      <section id="certifications" className="scroll-mt-28 space-y-6">
        <div className="flex flex-col gap-1.5">
          <span className="text-gold-text font-mono text-xs tracking-wider uppercase">
            #certifications
          </span>
          <h2 className="font-display text-foreground text-2xl font-bold tracking-tight">
            {t("palette.heading")}
          </h2>
          <p className="text-muted text-sm">{t("palette.shimmerNote")}</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PALETTE_TOKENS.map((token) => (
            <div
              key={token.key}
              className="border-border-subtle bg-surface/85 gold-border-shimmer space-y-3 rounded-2xl border p-4 backdrop-blur-sm"
            >
              <div className={`h-16 w-full rounded-xl ${token.swatchClass}`} />
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-foreground text-sm font-semibold">
                  {t(`palette.${token.key}`)}
                </span>
                <span className="text-muted font-mono text-[11px]">
                  {token.meta}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Smooth Scroll Anchor Check (#contact anchor) */}
      <section
        id="contact"
        className="border-border-subtle bg-surface/80 scroll-mt-28 flex flex-col items-start justify-between gap-4 rounded-2xl border p-6 backdrop-blur-sm sm:flex-row sm:items-center sm:p-8"
      >
        <div className="space-y-1.5">
          <span className="text-gold-text font-mono text-xs tracking-wider uppercase">
            #contact
          </span>
          <h2 className="font-display text-foreground text-xl font-bold">
            {t("anchors.heading")}
          </h2>
          <p className="text-muted max-w-[60ch] text-sm">{t("anchors.body")}</p>
        </div>

        <span
          data-cursor="pointer"
          className="cta-luminous-gold gold-glow inline-flex shrink-0 items-center rounded-full px-5 py-2.5 text-xs font-bold"
        >
          {t("palette.ctaSample")}
        </span>
      </section>
    </div>
  );
}
