"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import dynamic from "next/dynamic";

const LazyRequestCvModal = dynamic(
  () => import("./request-cv-modal").then((mod) => mod.RequestCvModal),
  { ssr: false }
);

type CvModalContextValue = {
  open: boolean;
  openCvModal: () => void;
  closeCvModal: () => void;
};

const CvModalContext = createContext<CvModalContextValue | null>(null);

export function CvModalProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);

  const openCvModal = useCallback(() => {
    setOpen(true);
  }, []);

  const closeCvModal = useCallback(() => {
    setOpen(false);
  }, []);

  const value = useMemo<CvModalContextValue>(
    () => ({ open, openCvModal, closeCvModal }),
    [open, openCvModal, closeCvModal]
  );

  return (
    <CvModalContext.Provider value={value}>
      {children}
      {open && <LazyRequestCvModal onClose={closeCvModal} />}
    </CvModalContext.Provider>
  );
}

export function useCvModal(): CvModalContextValue {
  const ctx = useContext(CvModalContext);
  if (!ctx) {
    throw new Error("useCvModal must be used within CvModalProvider");
  }
  return ctx;
}
