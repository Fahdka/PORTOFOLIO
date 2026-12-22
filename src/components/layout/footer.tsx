import { getTranslations } from "next-intl/server";
import { BrandLogo } from "@/components/layout/brand-logo";
import { SmartLink } from "@/components/layout/smart-link";

const FOOTER_LINKS = [
  { key: "services", href: "/services" },
  { key: "projects", href: "/projects" },
  { key: "blog", href: "/blog" },
  { key: "lab", href: "/lab" },
  { key: "certifications", href: "/certifications" },
  { key: "contact", href: "/#contact" },
] as const;

type FooterProps = {
  ownerName?: string;
  location?: string;
};

export async function Footer({
  ownerName = "Fahd Khalaf Raissa",
  location,
}: FooterProps = {}) {
  const t = await getTranslations("Footer");

  return (
    <footer className="border-border-subtle bg-canvas/70 border-t backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6">
        <div className="flex flex-col items-center justify-between gap-5 text-center sm:flex-row sm:text-left">
          <div className="flex flex-col items-center gap-1 sm:items-start">
            <SmartLink
              href="/"
              data-cursor="pointer"
              aria-label="fahdka. home"
              className="focus-visible:ring-gold-bright tactile-press inline-flex items-center rounded-md py-0.5 focus-visible:ring-2 focus-visible:outline-none"
            >
              <BrandLogo size="md" showWordmark />
            </SmartLink>
            <span className="text-muted font-sans text-xs">{t("role")}</span>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 font-sans text-sm font-medium"
          >
            {FOOTER_LINKS.map((item) => (
              <SmartLink
                key={item.key}
                href={item.href}
                data-cursor="pointer"
                className="text-muted hover:text-foreground focus-visible:ring-gold-bright rounded-sm transition-colors focus-visible:ring-2 focus-visible:outline-none"
              >
                {t(`links.${item.key}`)}
              </SmartLink>
            ))}
          </nav>
        </div>

        <div className="border-border-subtle text-muted flex flex-col items-center justify-between gap-2 border-t pt-5 font-sans text-xs sm:flex-row">
          <span>{location || t("location")}</span>
          <span>
            © 2026 {ownerName} · {t("rights")}
          </span>
        </div>
      </div>
    </footer>
  );
}
