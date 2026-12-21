"use client";

import { useSyncExternalStore } from "react";
import { Globe, Moon, Sun } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useTheme } from "@wrksz/themes/client";
import { usePathname, useRouter } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { cn } from "@/lib/utils";

const emptySubscribe = () => () => {};

export function FoundationControls() {
  const { theme, setTheme } = useTheme();
  const locale = useLocale() as AppLocale;
  const t = useTranslations("Foundation");
  const router = useRouter();
  const pathname = usePathname();

  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const isDark = mounted ? theme !== "light" : true;
  const nextLocale: AppLocale = locale === "en" ? "id" : "en";

  const handleToggleTheme = () => {
    setTheme(isDark ? "light" : "dark");
  };

  const handleSwitchLocale = () => {
    router.replace(pathname, { locale: nextLocale });
  };

  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <button
        type="button"
        onClick={handleToggleTheme}
        aria-label={t("switchTheme")}
        className={cn(
          "border-border-subtle bg-surface text-foreground inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-opacity hover:opacity-90"
        )}
      >
        {isDark ? (
          <Sun className="text-gold-text h-4 w-4" aria-hidden="true" />
        ) : (
          <Moon className="text-gold-text h-4 w-4" aria-hidden="true" />
        )}
        <span>
          {t("themeLabel")}:{" "}
          <span className="font-mono">
            {mounted ? (isDark ? t("darkMode") : t("lightMode")) : "—"}
          </span>
        </span>
      </button>

      <button
        type="button"
        onClick={handleSwitchLocale}
        aria-label={t("switchLanguage")}
        className={cn(
          "border-border-subtle bg-surface text-foreground inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-opacity hover:opacity-90"
        )}
      >
        <Globe className="text-gold-text h-4 w-4" aria-hidden="true" />
        <span className="font-mono">
          {locale.toUpperCase()} → {nextLocale.toUpperCase()}
        </span>
      </button>
    </div>
  );
}
