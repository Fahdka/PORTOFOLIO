"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

type SpotlightCardProps = {
  children: ReactNode;
  className?: string;
  as?: "div" | "article";
  style?: CSSProperties;
};

export function SpotlightCard({
  children,
  className,
  as = "div",
  style,
}: SpotlightCardProps) {
  const reducedMotion = useReducedMotion();
  const cardRef = useRef<HTMLDivElement>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const rafRef = useRef<number>(0);
  const coordsRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const scheduleUpdate = (opacity: string) => {
    if (rafRef.current !== 0) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = 0;
      const el = cardRef.current;
      if (!el) return;
      el.style.setProperty("--mx", `${coordsRef.current.x}px`);
      el.style.setProperty("--my", `${coordsRef.current.y}px`);
      el.style.setProperty("--spot-opacity", opacity);
    });
  };

  const handlePointerEnter = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || event.pointerType === "touch") return;
    const el = cardRef.current;
    if (!el) return;
    rectRef.current = el.getBoundingClientRect();
    coordsRef.current = {
      x: event.clientX - rectRef.current.left,
      y: event.clientY - rectRef.current.top,
    };
    scheduleUpdate("1");
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || event.pointerType === "touch") return;
    const el = cardRef.current;
    if (!el) return;
    const rect = rectRef.current ?? el.getBoundingClientRect();
    rectRef.current = rect;
    coordsRef.current = {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    };
    scheduleUpdate("1");
  };

  const handlePointerLeave = () => {
    rectRef.current = null;
    if (rafRef.current !== 0) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    cardRef.current?.style.setProperty("--spot-opacity", "0");
  };

  const sharedClass = cn(
    "spotlight-card hover:-translate-y-0.5 active:scale-[0.985]",
    className
  );

  if (as === "article") {
    return (
      <article
        ref={cardRef}
        onPointerEnter={handlePointerEnter}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className={sharedClass}
        style={style}
      >
        <span aria-hidden="true" className="spotlight-card-surface" />
        <span aria-hidden="true" className="spotlight-card-border" />
        {children}
      </article>
    );
  }

  return (
    <div
      ref={cardRef}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={sharedClass}
      style={style}
    >
      <span aria-hidden="true" className="spotlight-card-surface" />
      <span aria-hidden="true" className="spotlight-card-border" />
      {children}
    </div>
  );
}
