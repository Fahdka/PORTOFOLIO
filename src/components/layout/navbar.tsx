"use client";

import { useEffect, useState } from "react";
import { useHydrated, useTheme } from "@wrksz/themes/client";
import { ArrowRight, Globe, Moon, Search, Sun } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useLocale, useTranslations } from "next-intl";
import { BrandLogo } from "@/components/layout/brand-logo";
import { useCommandPalette } from "@/components/layout/command-palette-context";
import { Magnetic } from "@/components/ui/magnetic";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { motionSprings } from "@/lib/motion";
import { useSmartNavigation } from "@/lib/navigation";
import { useActiveSection, type ActiveNavSection } from "@/lib/use-active-section";
import { useIsMacOs } from "@/lib/use-os-shortcut";
import { cn } from "@/lib/utils";

const NAV_ITEMS: ReadonlyArray<{
  key: "works" | "about" | "blog" | "lab" | "contact";
  href: string;
  section: ActiveNavSection;
}> = [
  { key: "works", href: "/#works", section: "works" },
  { key: "about", href: "/#about", section: "about" },
  { key: "blog", href: "/blog", section: "blog" },
  { key: "lab", href: "/lab", section: "lab" },
  { key: "contact", href: "/#contact", section: "contact" },
];

const SEARCH_PROMPT_KEYS = ["works", "cv", "lab", "notes"] as const;

export function Navbar() {
  const t = useTranslations("Nav");
  const locale = useLocale() as AppLocale;
  const router = useRouter();
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  const hydrated = useHydrated();
  const reducedMotion = Boolean(useReducedMotion());
  const isMacOs = useIsMacOs();
  const { toggle: toggleCommandPalette } = useCommandPalette();
  const { handleLinkClick } = useSmartNavigation();
  const activeSection = useActiveSection();

  const [promptIndex, setPromptIndex] = useState(0);
  const [searchPaused, setSearchPaused] = useState(false);

  const isDark = hydrated ? resolvedTheme !== "light" : true;
  const nextLocale: AppLocale = locale === "en" ? "id" : "en";
  const shortcutLabel = isMacOs ? "⌘K" : "Ctrl K";

  useEffect(() => {
    if (reducedMotion || searchPaused) return;
    const intervalId = window.setInterval(() => {
      setPromptIndex((prev) => (prev + 1) % SEARCH_PROMPT_KEYS.length);
    }, 4000);
    return () => window.clearInterval(intervalId);
  }, [reducedMotion, searchPaused]);

  const activePromptKey = SEARCH_PROMPT_KEYS[promptIndex];
  const activePromptText = t(`searchPrompts.${activePromptKey}`);

  const handleToggleTheme = () => {
    setTheme(isDark ? "light" : "dark");
  };

  const handleSwitchLocale = () => {
    router.replace(pathname, { locale: nextLocale });
  };

  return (
    <>
      {/* Top-edge gradient scrim below floating navbar to mask scrolled content cleanly */}
      <div
        aria-hidden="true"
        className="from-canvas via-canvas/75 pointer-events-none fixed inset-x-0 top-0 z-30 h-20 bg-gradient-to-b to-transparent"
      />
      <header className="pointer-events-none fixed inset-x-0 top-3.5 z-40 px-3 sm:top-4 sm:px-6">
      <div className="pointer-events-auto mx-auto max-w-6xl">
        <nav
          aria-label="Primary navigation"
          className="border-border-subtle bg-glass flex items-center justify-between gap-2 rounded-full border px-3.5 py-2 backdrop-blur-md transition-colors sm:px-4"
          style={{ boxShadow: "var(--shadow-pill)" }}
        >
          {/* Left: Adaptive Brand Logo (F Prism + fahdka.) */}
          <Link
            href="/"
            onClick={handleLinkClick("/")}
            data-cursor="pointer"
            aria-label="fahdka. home"
            className="focus-visible:ring-gold-bright tactile-press inline-flex shrink-0 items-center rounded-full px-1 py-0.5 focus-visible:ring-2 focus-visible:outline-none"
          >
            <BrandLogo size="sm" showWordmark />
          </Link>

          {/* Center: Clean Inter Links (Desktop md+) */}
          <div className="hidden items-center gap-0.5 md:flex lg:gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.section;

              return (
                <Link
                  key={item.key}
                  href={item.href}
                  onClick={handleLinkClick(item.href)}
                  aria-current={isActive ? "page" : undefined}
                  data-cursor="pointer"
                  className={cn(
                    "focus-visible:ring-gold-bright tactile-press relative inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 font-sans text-[13px] whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:outline-none lg:px-3",
                    isActive
                      ? "bg-foreground/[0.07] text-foreground font-semibold dark:bg-white/[0.09]"
                      : "text-muted hover:text-foreground font-medium"
                  )}
                >
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="bg-gold-core dark:bg-gold-bright h-1.5 w-1.5 rounded-full"
                    />
                  )}
                  <span>{t(`links.${item.key}`)}</span>
                </Link>
              );
            })}
          </div>

          {/* Right: Interactive Search Pill + Globe EN/ID + Theme Toggle + Desktop CTA */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={toggleCommandPalette}
              onMouseEnter={() => setSearchPaused(true)}
              onMouseLeave={() => setSearchPaused(false)}
              onFocus={() => setSearchPaused(true)}
              onBlur={() => setSearchPaused(false)}
              data-cursor="pointer"
              aria-label={t("commandPalette")}
              title={t("commandPalette")}
              className="border-border-subtle bg-surface/75 text-muted hover:border-gold-core/55 hover:text-foreground hover:shadow-[0_0_16px_rgba(212,175,55,0.22)] focus-visible:border-gold-core/60 focus-visible:ring-gold-bright tactile-press group inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border transition-[border-color,box-shadow,color,background-color] duration-200 focus-visible:ring-2 focus-visible:outline-none md:w-[152px] md:justify-between md:px-3 lg:w-[196px] xl:w-[238px] dark:hover:border-gold-bright/50 dark:hover:shadow-[0_0_20px_rgba(245,208,97,0.18)]"
            >
              <span className="flex min-w-0 items-center gap-2">
                <Search
                  className="group-hover:text-gold-text h-3.5 w-3.5 shrink-0 transition-colors"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span className="relative hidden h-4 min-w-0 flex-1 overflow-hidden text-left font-sans text-xs font-medium md:flex md:items-center">
                  {reducedMotion ? (
                    <span className="truncate">{t("searchPrompts.works")}</span>
                  ) : (
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.span
                        key={`${locale}-${activePromptKey}`}
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -5 }}
                        transition={{
                          duration: 0.24,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        className="block truncate"
                      >
                        {activePromptText}
                      </motion.span>
                    </AnimatePresence>
                  )}
                </span>
              </span>

              <kbd className="border-border-subtle bg-canvas/80 text-muted hidden shrink-0 items-center rounded border px-1.5 py-0.5 font-sans text-[10px] leading-none font-semibold tracking-tight whitespace-nowrap xl:inline-flex">
                {shortcutLabel}
              </kbd>
            </button>

            <button
              type="button"
              onClick={handleSwitchLocale}
              data-cursor="pointer"
              aria-label={t("switchLanguage")}
              title={t("switchLanguage")}
              className="border-border-subtle bg-surface/70 text-foreground hover:border-border-strong focus-visible:ring-gold-bright tactile-press inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-full border px-2.5 font-sans text-xs font-medium focus-visible:ring-2 focus-visible:outline-none"
            >
              <Globe
                className="text-muted h-3.5 w-3.5 shrink-0"
                aria-hidden="true"
              />
              <span className="uppercase">{locale}</span>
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
              className="border-border-subtle bg-surface/70 text-foreground hover:border-border-strong focus-visible:ring-gold-bright tactile-press relative flex h-9 w-9 cursor-pointer items-center justify-center overflow-hidden rounded-full border focus-visible:ring-2 focus-visible:outline-none"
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

            <Magnetic className="hidden md:inline-flex">
              <Link
                href="/services"
                onClick={handleLinkClick("/services")}
                aria-current={activeSection === "services" ? "page" : undefined}
                data-cursor="pointer"
                className="cta-luminous-gold gold-glow tactile-press group focus-visible:ring-gold-bright inline-flex h-9 items-center gap-1.5 rounded-full px-4 font-sans text-xs font-semibold whitespace-nowrap outline-none hover:scale-[1.02] focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
              >
                <span className="relative z-10">{t("cta")}</span>
                <ArrowRight
                  className="relative z-10 h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </Magnetic>
          </div>
        </nav>
      </div>
    </header>
    </>
  );
}
