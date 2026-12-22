import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

const FOOTER_LINKS = [
  { key: "projects", href: "/projects" },
  { key: "blog", href: "/blog" },
  { key: "lab", href: "/lab" },
  { key: "certifications", href: "/certifications" },
  { key: "contact", href: "/#contact" },
] as const;

type FooterProps = {
  ownerName?: string;
  monogram?: string;
  location?: string;
};

export async function Footer({
  ownerName = "Fahd Khalaf Raissa",
  monogram = "FK",
  location,
}: FooterProps = {}) {
  const t = await getTranslations("Footer");

  return (
    <footer className="border-border-subtle bg-canvas/60 border-t backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-8">
        <div className="flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
          <div className="flex items-center gap-3">
            <span className="border-border-strong bg-surface font-display text-foreground flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-[11px] font-extrabold">
              {monogram}
            </span>
            <div className="flex flex-col leading-tight">
              <span className="text-foreground text-xs font-semibold">
                © 2026 {ownerName}
              </span>
              <span className="text-muted text-[11px]">{t("role")}</span>
            </div>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 font-mono text-[11px]"
          >
            {FOOTER_LINKS.map((item) => (
              <Link
                key={item.key}
                href={item.href}
                data-cursor="pointer"
                className="text-muted hover:text-gold-text focus-visible:ring-gold-bright rounded-sm transition-colors focus-visible:ring-2 focus-visible:outline-none"
              >
                {t(`links.${item.key}`)}
              </Link>
            ))}
          </nav>
        </div>

        <div className="border-border-subtle text-muted flex flex-wrap items-center justify-center gap-x-4 gap-y-1 border-t pt-4 font-mono text-[11px] sm:justify-between">
          <span>{location || t("location")}</span>
          <span>{t("rights")}</span>
        </div>
      </div>
    </footer>
  );
}
