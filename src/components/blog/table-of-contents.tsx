"use client";

import { useEffect, useState } from "react";
import { ListTree } from "lucide-react";
import { cn } from "@/lib/utils";
import type { BlogHeading } from "@/types/portfolio";

type TableOfContentsProps = {
  headings: readonly BlogHeading[];
  title: string;
  variant: "desktop" | "mobile";
};

export function TableOfContents({
  headings,
  title,
  variant,
}: TableOfContentsProps) {
  const [activeId, setActiveId] = useState<string>(headings[0]?.id ?? "");

  useEffect(() => {
    if (headings.length === 0) return;

    const elements = headings
      .map((heading) => document.getElementById(heading.id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) =>
              a.target.getBoundingClientRect().top -
              b.target.getBoundingClientRect().top
          );

        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-96px 0px -65% 0px",
        threshold: 0,
      }
    );

    for (const element of elements) {
      observer.observe(element);
    }

    return () => observer.disconnect();
  }, [headings]);

  if (headings.length === 0) {
    return null;
  }

  if (variant === "mobile") {
    return (
      <details className="border-border-subtle bg-surface/80 rounded-2xl border p-4 backdrop-blur-sm lg:hidden">
        <summary className="text-foreground flex cursor-pointer list-none items-center gap-2 font-mono text-xs font-semibold tracking-wider uppercase">
          <ListTree className="text-gold-text h-4 w-4" aria-hidden="true" />
          <span>{title}</span>
        </summary>
        <nav aria-label={title} className="mt-3 border-t border-[var(--border-subtle)] pt-3">
          <ul className="space-y-2">
            {headings.map((heading) => {
              const isActive = activeId === heading.id;
              return (
                <li
                  key={heading.id}
                  className={cn(heading.level === 3 && "pl-4")}
                >
                  <a
                    href={`#${heading.id}`}
                    className={cn(
                      "block text-sm leading-snug transition-colors",
                      isActive
                        ? "text-gold-text font-medium"
                        : "text-muted hover:text-foreground"
                    )}
                  >
                    {heading.text}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </details>
    );
  }

  return (
    <aside className="hidden lg:block">
      <div className="border-border-subtle bg-surface/75 sticky top-28 rounded-2xl border p-5 backdrop-blur-sm">
        <div className="text-foreground mb-4 flex items-center gap-2 font-mono text-[11px] font-semibold tracking-[0.12em] uppercase">
          <ListTree className="text-gold-text h-3.5 w-3.5" aria-hidden="true" />
          <span>{title}</span>
        </div>

        <nav aria-label={title}>
          <ul className="border-border-subtle space-y-1 border-l">
            {headings.map((heading) => {
              const isActive = activeId === heading.id;
              return (
                <li key={heading.id}>
                  <a
                    href={`#${heading.id}`}
                    className={cn(
                      "-ml-px block border-l-2 py-1.5 text-[13px] leading-snug transition-colors",
                      heading.level === 3 ? "pl-6" : "pl-3.5",
                      isActive
                        ? "border-gold-bright text-gold-text font-medium"
                        : "text-muted hover:border-border-strong hover:text-foreground border-transparent"
                    )}
                  >
                    {heading.text}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </aside>
  );
}
