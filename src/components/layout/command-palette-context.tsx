"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import dynamic from "next/dynamic";
import type { CommandPostItem, CommandProjectItem } from "@/types/portfolio";

const LazyCommandPaletteDialog = dynamic(
  () =>
    import("./command-palette-dialog").then(
      (mod) => mod.CommandPaletteDialog
    ),
  { ssr: false }
);

type CommandPaletteContextValue = {
  open: boolean;
  setOpen: (next: boolean) => void;
  toggle: () => void;
};

const CommandPaletteContext = createContext<CommandPaletteContextValue | null>(
  null
);

type CommandPaletteProviderProps = {
  projects: readonly CommandProjectItem[];
  posts: readonly CommandPostItem[];
  showWhatsapp: boolean;
  showPublicEmail: boolean;
  showCvButton: boolean;
  publicCvUrl: string | null;
  emailLocal?: string;
  emailDomain?: string;
  children: ReactNode;
};

export function CommandPaletteProvider({
  projects,
  posts,
  showWhatsapp,
  showPublicEmail,
  showCvButton,
  publicCvUrl,
  emailLocal,
  emailDomain,
  children,
}: CommandPaletteProviderProps) {
  const [open, setOpen] = useState(false);

  const toggle = useCallback(() => {
    setOpen((prev) => !prev);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        (event.metaKey || event.ctrlKey) &&
        event.key.toLowerCase() === "k"
      ) {
        event.preventDefault();
        setOpen((prev) => !prev);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const value = useMemo<CommandPaletteContextValue>(
    () => ({ open, setOpen, toggle }),
    [open, toggle]
  );

  return (
    <CommandPaletteContext.Provider value={value}>
      {children}
      {open && (
        <LazyCommandPaletteDialog
          onClose={() => setOpen(false)}
          projects={projects}
          posts={posts}
          showWhatsapp={showWhatsapp}
          showPublicEmail={showPublicEmail}
          showCvButton={showCvButton}
          publicCvUrl={publicCvUrl}
          emailLocal={emailLocal}
          emailDomain={emailDomain}
        />
      )}
    </CommandPaletteContext.Provider>
  );
}

export function useCommandPalette(): CommandPaletteContextValue {
  const ctx = useContext(CommandPaletteContext);
  if (!ctx) {
    throw new Error(
      "useCommandPalette must be used within CommandPaletteProvider"
    );
  }
  return ctx;
}
