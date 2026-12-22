"use client";

import { useState } from "react";
import { Briefcase, Home, Layers, Mail, User } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { motionSprings } from "@/lib/motion";
import { useSmartNavigation } from "@/lib/navigation";
import {
  useActiveSection,
  type ActiveNavSection,
} from "@/lib/use-active-section";
import { cn } from "@/lib/utils";

const DOCK_ITEMS: ReadonlyArray<{
  key: "home" | "works" | "about" | "build" | "contact";
  href: string;
  section: ActiveNavSection;
  icon: typeof Home;
}> = [
  { key: "home", href: "/", section: "home", icon: Home },
  { key: "works", href: "/#works", section: "works", icon: Briefcase },
  { key: "about", href: "/#about", section: "about", icon: User },
  { key: "build", href: "/services", section: "services", icon: Layers },
  { key: "contact", href: "/#contact", section: "contact", icon: Mail },
];

export function MobileBottomDock() {
  const t = useTranslations("Nav.links");
  const { handleLinkClick } = useSmartNavigation();
  const activeSection = useActiveSection();
  const reducedMotion = useReducedMotion();
  const [layoutArmed, setLayoutArmed] = useState(false);

  const armLayout = () => {
    if (!layoutArmed) setLayoutArmed(true);
  };
  const canAnimateLayout = !reducedMotion && layoutArmed;

  return (
    <nav
      aria-label="Mobile quick navigation"
      onPointerDown={armLayout}
      onFocusCapture={armLayout}
      className="fixed inset-x-3 z-40 md:hidden"
      style={{ bottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
    >
      <div
        className="border-border-strong bg-dock grid grid-cols-5 gap-1 rounded-2xl border px-1.5 py-1.5 backdrop-blur-xl"
        style={{ boxShadow: "var(--shadow-pill)" }}
      >
        {DOCK_ITEMS.map(({ key, href, section, icon: Icon }) => {
          const isActive = activeSection === section;

          return (
            <Link
              key={key}
              href={href}
              onClick={handleLinkClick(href)}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "focus-visible:ring-gold-bright relative flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1.5 font-sans text-[10px] leading-none transition-[transform,color] duration-150 outline-none active:scale-[0.95] focus-visible:ring-2 focus-visible:outline-none",
                isActive
                  ? "text-gold-text font-semibold"
                  : "text-muted hover:text-foreground font-medium"
              )}
            >
              {isActive && (
                <motion.span
                  layoutId={canAnimateLayout ? "mobile-dock-pill" : undefined}
                  transition={motionSprings.snappy}
                  className="bg-gold-core/15 border-gold-core/25 absolute inset-0 rounded-xl border"
                />
              )}
              <Icon
                className="relative z-10 h-[18px] w-[18px] shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span className="relative z-10 mt-0.5 truncate">{t(key)}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
