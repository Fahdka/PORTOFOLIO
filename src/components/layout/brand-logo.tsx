import { cn } from "@/lib/utils";

type BrandLogoProps = {
  showWordmark?: boolean;
  size?: "sm" | "md";
  className?: string;
};

export function BrandLogo({
  showWordmark = true,
  size = "md",
  className,
}: BrandLogoProps) {
  return (
    <span
      className={cn(
        "text-ink inline-flex shrink-0 items-center select-none",
        size === "sm" ? "gap-2" : "gap-2.5",
        className
      )}
    >
      <svg
        viewBox="0 0 100 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        shapeRendering="geometricPrecision"
        aria-hidden={showWordmark ? true : undefined}
        role={showWordmark ? undefined : "img"}
        aria-label={showWordmark ? undefined : "fahdka."}
        className={cn(
          "shrink-0",
          size === "sm" ? "h-6 w-5 sm:h-[26px] sm:w-[22px]" : "h-7 w-[23px] sm:h-8 sm:w-[27px]"
        )}
      >
        {/* Structural F upper arm + stem */}
        <path
          d="M0 0H100L75.4 22.7H25V53.8L13.7 64.2L0 51.8Z"
          fill="currentColor"
        />
        {/* Structural F middle chevron (>) */}
        <path
          d="M57.3 39.8H77.6L100 60L77.6 80.2H30.2L43.3 67.9H73.1L81.8 60L75 53.8L68.6 59.8H35.7Z"
          fill="currentColor"
        />
        {/* Structural F lower stem foot */}
        <path
          d="M12.4 81.3L25 92.9V120H0V92.8Z"
          fill="currentColor"
        />
        {/* Small Sapphire Blue corner node below diagonal bar */}
        <path
          d="M18.6 75.6L25 81.4V92.9L12.4 81.3Z"
          fill="var(--brand-prism-blue, #3B82F6)"
        />
        {/* Middle diagonal bar (Champagne Gold) */}
        <path
          d="M40.2 39.8H57.3L0 92.8V77Z"
          fill="#D4A64A"
        />
      </svg>

      {showWordmark && (
        <span
          className={cn(
            "font-display text-ink leading-none font-bold tracking-tight",
            size === "sm" ? "text-[1.125rem]" : "text-xl"
          )}
        >
          fahdka
          <span aria-hidden="true" className="text-[#D4A64A]">
            .
          </span>
        </span>
      )}
    </span>
  );
}
