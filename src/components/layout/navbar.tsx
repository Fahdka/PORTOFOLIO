"use client";

import { useEffect, useState } from "react";
import { useHydrated, useTheme } from "@wrksz/themes/client";
import { ArrowRight, Menu, Moon, Search, Sun, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useLocale, useTranslations } from "next-intl";
import { useCommandPalette } from "@/components/layout/command-palette-context";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { motionSprings } from "@/lib/motion";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { key: "works", href: "/#works", matchPrefix: "/projects" },
  { key: "about", href: "/#about", matchPrefix: null },
  { key: "blog", href: "/blog", matchPrefix: "/blog" },
  { key: "lab", href: "/lab", matchPrefix: "/lab" },
  { key: "certifications", href: "/#certifications", matchPrefix: "/certifications" },
  { key: "contact", href: "/#contact", matchPrefix: null },
] as const;

type NavbarProps = {
  ownerName?: string;
  monogram?: string;
  isAvailable?: boolean;
  availabilityStatus?: string;
};

export function Navbar({
  ownerName,
  monogram = "FK",
  isAvailable = true,
  availabilityStatus,
}: NavbarProps) {
  const t = useTranslations("Nav");
  const locale = useLocale() as AppLocale;
  const router = useRouter();
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  const hydrated = useHydrated();
  const { toggle: toggleCommandPalette } = useCommandPalette();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isDark = hydrated ? resolvedTheme !== "light" : true;
  const nextLocale: AppLocale = locale === "en" ? "id" : "en";
  const displayName = ownerName ? ownerName.toUpperCase() : t("brandName");
  const shortStatus = isAvailable ? t("availableShort") : t("unavailableShort");
  const fullStatus = availabilityStatus || t("availableFull");
  const statusDotClass = isAvailable
    ? "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.7)]"
    : "bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.7)]";

  useEffect(() => {
    if (!mobileOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen]);

  const handleToggleTheme = () => {
    setTheme(isDark ? "light" : "dark");
  };

  const handleSwitchLocale = () => {
    router.replace(pathname, { locale: nextLocale });
  };

  const handleCloseMobile = () => {
    setMobileOpen(false);
  };

  return (
    <header className="pointer-events-none fixed inset-x-0 top-4 z-50 px-3 sm:px-6">
      <div className="pointer-events-auto mx-auto max-w-6xl">
        <nav
          aria-label="Primary navigation"
          className="border-border-subtle bg-glass flex items-center justify-between gap-2 rounded-full border px-2.5 py-2 backdrop-blur-md transition-colors sm:px-3"
          style={{ boxShadow: "var(--shadow-pill)" }}
        >
          {/* Left: Monogram + Identity + Availability */}
          <Link
            href="/"
            onClick={handleCloseMobile}
            data-cursor="pointer"
            className="focus-visible:ring-gold-bright flex shrink-0 items-center gap-2.5 rounded-full pr-1 focus-visible:ring-2 focus-visible:outline-none"
          >
            <span className="border-border-strong bg-surface font-display text-foreground relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-xs font-extrabold tracking-tight">
              {monogram}
              <span
                aria-hidden="true"
                className={cn(
                  "border-surface absolute -right-0.5 -bottom-0.5 h-2.5 w-2.5 rounded-full border-2 xl:hidden",
                  isAvailable ? "bg-emerald-400" : "bg-amber-400"
                )}
              />
            </span>

            <span className="hidden min-w-0 flex-col leading-none xl:flex">
              <span className="font-display text-foreground text-xs font-bold tracking-[0.06em] whitespace-nowrap">
                {displayName}
              </span>
              <span className="text-muted mt-1 flex items-center gap-1.5 font-mono text-[10px] tracking-[0.12em] whitespace-nowrap">
                <span
                  aria-hidden="true"
                  className={cn(
                    "inline-block h-1.5 w-1.5 rounded-full",
                    statusDotClass
                  )}
                />
                {shortStatus}
              </span>
            </span>
          </Link>

          {/* Center: Bracketed Mono Links (Desktop/Tablet md+) */}
          <div className="hidden items-center gap-0.5 md:flex lg:gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive =
                item.matchPrefix !== null &&
                pathname.startsWith(item.matchPrefix);

              return (
                <Link
                  key={item.key}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  data-cursor="pointer"
                  className={cn(
                    "focus-visible:ring-gold-bright rounded-full px-1.5 py-1.5 font-mono text-[11px] whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:outline-none lg:px-2 lg:text-xs",
                    isActive
                      ? "text-gold-text font-semibold"
                      : "text-muted hover:text-foreground"
                  )}
                >
                  <span aria-hidden="true" className="text-border-strong mr-0.5">
                    [
                  </span>
                  {t(`links.${item.key}`)}
                  <span aria-hidden="true" className="text-border-strong ml-0.5">
                    ]
                  </span>
                </Link>
              );
            })}
          </div>

          {/* Right: Cmd+K + Locale Switcher + Theme Toggle + CTA / Mobile Menu */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={toggleCommandPalette}
              data-cursor="pointer"
              aria-label={t("commandPalette")}
              title={`${t("commandPalette")} (Ctrl/Cmd + K)`}
              className="border-border-subtle bg-surface/70 text-muted hover:border-gold-core/50 hover:text-foreground focus-visible:ring-gold-bright inline-flex h-9 w-9 cursor-pointer items-center justify-center gap-1.5 rounded-full border transition-colors focus-visible:ring-2 focus-visible:outline-none lg:w-auto lg:px-3"
            >
              <Search className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <kbd className="hidden font-mono text-[10px] font-medium lg:inline">
                {t("searchShortcut")}
              </kbd>
            </button>

            <button
              type="button"
              onClick={handleSwitchLocale}
              data-cursor="pointer"
              aria-label={t("switchLanguage")}
              className="border-border-subtle bg-surface/70 hover:border-border-strong focus-visible:ring-gold-bright inline-flex h-9 min-w-[60px] cursor-pointer items-center justify-center gap-1 rounded-full border px-2.5 font-mono text-[11px] transition-colors focus-visible:ring-2 focus-visible:outline-none"
            >
              <span
                className={cn(
                  locale === "id"
                    ? "text-foreground font-semibold"
                    : "text-muted font-normal"
                )}
              >
                ID
              </span>
              <span aria-hidden="true" className="text-muted/60">
                /
              </span>
              <span
                className={cn(
                  locale === "en"
                    ? "text-foreground font-semibold"
                    : "text-muted font-normal"
                )}
              >
                EN
              </span>
            </button>

            <button
              type="button"
              onClick={handleToggleTheme}
              data-cursor="pointer"
              aria-label={t("toggleTheme")}
              title={
                hydrated
                  ? isDark
                    ? t("lightMode")
                    : t("darkMode")
                  : t("toggleTheme")
              }
              className="border-border-subtle bg-surface/70 text-foreground hover:border-gold-core/50 focus-visible:ring-gold-bright relative flex h-9 w-9 cursor-pointer items-center justify-center overflow-hidden rounded-full border transition-colors focus-visible:ring-2 focus-visible:outline-none"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={isDark ? "dark" : "light"}
                  initial={{ scale: 0.6, opacity: 0, rotate: -35 }}
                  animate={{ scale: 1, opacity: 1, rotate: 0 }}
                  exit={{ scale: 0.6, opacity: 0, rotate: 35 }}
                  transition={motionSprings.snappy}
                  className="flex items-center justify-center"
                >
                  {isDark ? (
                    <Sun
                      className="text-gold-bright h-4 w-4"
                      aria-hidden="true"
                    />
                  ) : (
                    <Moon
                      className="text-gold-text h-4 w-4"
                      aria-hidden="true"
                    />
                  )}
                </motion.span>
              </AnimatePresence>
            </button>

            <Link
              href="/#contact"
              data-cursor="pointer"
              className="cta-luminous-gold gold-glow group focus-visible:ring-gold-bright hidden h-9 items-center gap-1.5 rounded-full px-3.5 text-xs font-bold whitespace-nowrap transition-transform hover:scale-[1.03] focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none md:inline-flex"
            >
              <span>{t("cta")}</span>
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={mobileOpen ? t("closeMenu") : t("openMenu")}
              className="border-border-subtle bg-surface/70 text-foreground hover:border-border-strong focus-visible:ring-gold-bright flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border transition-colors focus-visible:ring-2 focus-visible:outline-none md:hidden"
            >
              {mobileOpen ? (
                <X className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Menu className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </nav>

        {/* Mobile Drawer (<768px) */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.nav
              id="mobile-nav-drawer"
              aria-label="Mobile navigation"
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={motionSprings.smooth}
              className="border-border-subtle bg-glass mt-2.5 flex flex-col gap-1 rounded-3xl border p-4 backdrop-blur-xl md:hidden"
              style={{ boxShadow: "var(--shadow-pill)" }}
            >
              <div className="border-border-subtle mb-2 flex items-center justify-between border-b pb-3">
                <span className="font-display text-foreground text-xs font-bold tracking-[0.06em]">
                  {displayName}
                </span>
                <span className="text-muted flex items-center gap-1.5 font-mono text-[10px]">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "inline-block h-1.5 w-1.5 rounded-full",
                      isAvailable ? "bg-emerald-400" : "bg-amber-400"
                    )}
                  />
                  {shortStatus}
                </span>
              </div>

              {NAV_ITEMS.map((item) => {
                const isActive =
                  item.matchPrefix !== null &&
                  pathname.startsWith(item.matchPrefix);

                return (
                  <Link
                    key={item.key}
                    href={item.href}
                    onClick={handleCloseMobile}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "hover:bg-surface/80 focus-visible:ring-gold-bright flex items-center rounded-xl px-3 py-2.5 font-mono text-sm transition-colors focus-visible:ring-2 focus-visible:outline-none",
                      isActive
                        ? "text-gold-text font-semibold"
                        : "text-muted hover:text-foreground"
                    )}
                  >
                    <span aria-hidden="true" className="text-border-strong mr-2">
                      [
                    </span>
                    {t(`links.${item.key}`)}
                    <span aria-hidden="true" className="text-border-strong ml-2">
                      ]
                    </span>
                  </Link>
                );
              })}

              <button
                type="button"
                onClick={() => {
                  handleCloseMobile();
                  toggleCommandPalette();
                }}
                className="border-border-subtle bg-surface/65 text-muted hover:border-gold-core/50 hover:text-foreground focus-visible:ring-gold-bright mt-2 flex items-center justify-between rounded-xl border px-3 py-2.5 font-mono text-xs transition-colors focus-visible:ring-2 focus-visible:outline-none"
              >
                <span className="flex items-center gap-2">
                  <Search className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t("commandPalette")}</span>
                </span>
                <kbd className="text-gold-text font-mono text-[10px]">
                  {t("searchShortcut")}
                </kbd>
              </button>

              <p className="text-muted px-3 pt-2 text-xs">{fullStatus}</p>

              <Link
                href="/#contact"
                onClick={handleCloseMobile}
                className="cta-luminous-gold gold-glow focus-visible:ring-gold-bright mt-3 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full px-5 text-sm font-bold focus-visible:ring-2 focus-visible:outline-none"
              >
                <span>{t("cta")}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
