import { getTranslations } from "next-intl/server";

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
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-8 text-center sm:flex-row sm:text-left">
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

        <div className="text-muted flex flex-wrap items-center justify-center gap-x-4 gap-y-1 font-mono text-[11px]">
          <span>{location || t("location")}</span>
          <span aria-hidden="true" className="text-border-strong">
            /
          </span>
          <span>{t("rights")}</span>
        </div>
      </div>
    </footer>
  );
}
