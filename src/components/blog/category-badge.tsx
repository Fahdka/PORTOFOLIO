import { cn } from "@/lib/utils";
import type { BlogCategoryAccent } from "@/types/portfolio";

type CategoryBadgeProps = {
  label: string;
  accentColor?: BlogCategoryAccent;
  className?: string;
};

export function CategoryBadge({
  label,
  accentColor = "blue",
  className,
}: CategoryBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-medium tracking-wide",
        accentColor === "gold" &&
          "border-gold-core/45 bg-gold-core/10 text-gold-text",
        accentColor === "blue" &&
          "border-blue-500/35 bg-blue-500/10 text-blue-700 dark:text-sky-300",
        accentColor === "neutral" &&
          "border-border-strong bg-canvas/75 text-muted",
        className
      )}
    >
      {label}
    </span>
  );
}
