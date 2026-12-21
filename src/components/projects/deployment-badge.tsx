import { getTranslations } from "next-intl/server";
import { cn } from "@/lib/utils";
import type { DeploymentStatus } from "@/types/portfolio";

type DeploymentBadgeProps = {
  status: DeploymentStatus;
  compact?: boolean;
  className?: string;
};

const STATUS_STYLES: Record<DeploymentStatus, { dot: string; pill: string }> = {
  live: {
    dot: "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.75)]",
    pill: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  },
  maintenance: {
    dot: "bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.7)]",
    pill: "border-amber-500/35 bg-amber-500/10 text-amber-800 dark:text-amber-300",
  },
  demo_on_request: {
    dot: "bg-gold-bright shadow-[0_0_8px_rgba(245,208,97,0.7)]",
    pill: "border-gold-core/40 bg-gold-core/10 text-gold-text",
  },
  internal: {
    dot: "bg-muted",
    pill: "border-border-strong bg-surface text-muted",
  },
};

export async function DeploymentBadge({
  status,
  compact = false,
  className,
}: DeploymentBadgeProps) {
  const t = await getTranslations("Projects.status");
  const styles = STATUS_STYLES[status];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border font-mono leading-none font-medium whitespace-nowrap",
        compact ? "px-2.5 py-1 text-[10px]" : "px-3 py-1.5 text-[11px]",
        styles.pill,
        className
      )}
    >
      <span
        aria-hidden="true"
        className={cn("inline-block h-1.5 w-1.5 shrink-0 rounded-full", styles.dot)}
      />
      <span>{t(status)}</span>
    </span>
  );
}
