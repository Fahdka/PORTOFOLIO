"use client";

import type { ReactNode } from "react";
import { LucideProvider } from "lucide-react";

type IconProviderProps = {
  children: ReactNode;
};

export function IconProvider({ children }: IconProviderProps) {
  return <LucideProvider strokeWidth={1.75}>{children}</LucideProvider>;
}
