import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import {
  metadata as studioMetadata,
  viewport as studioViewport,
} from "next-sanity/studio";
import { isSanityConfigured } from "@/sanity/env";
import { StudioClient } from "./studio-client";

export const metadata: Metadata = {
  ...studioMetadata,
  title: "Sanity Studio | fahdka.my.id",
  robots: {
    index: false,
    follow: false,
  },
};

export const viewport: Viewport = {
  ...studioViewport,
};

function StudioSetupNotice() {
  return (
    <main
      style={{
        minHeight: "100dvh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
        backgroundColor: "#0a0d14",
        color: "#e6edf7",
        fontFamily:
          'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      }}
    >
      <section
        style={{
          width: "100%",
          maxWidth: "560px",
          borderRadius: "20px",
          border: "1px solid rgba(255, 255, 255, 0.14)",
          backgroundColor: "#111622",
          padding: "32px",
          boxShadow: "0 24px 64px rgba(0, 0, 0, 0.45)",
        }}
      >
        <p
          style={{
            margin: "0 0 12px",
            fontSize: "11px",
            fontWeight: 600,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: "#eab308",
          }}
        >
          Sanity Studio // Setup Required
        </p>
        <h1
          style={{
            margin: "0 0 12px",
            fontSize: "24px",
            fontWeight: 700,
            letterSpacing: "-0.02em",
          }}
        >
          Connect your Sanity project to unlock /studio
        </h1>
        <p
          style={{
            margin: "0 0 20px",
            fontSize: "14px",
            lineHeight: 1.65,
            color: "#94a3b8",
          }}
        >
          Add the following environment variables to your{" "}
          <code style={{ color: "#f8fafc" }}>.env.local</code> file (or Vercel
          Project Settings), then restart or redeploy:
        </p>
        <pre
          style={{
            margin: "0 0 20px",
            overflowX: "auto",
            borderRadius: "12px",
            border: "1px solid rgba(255, 255, 255, 0.1)",
            backgroundColor: "#0a0d14",
            padding: "16px",
            fontSize: "12px",
            lineHeight: 1.7,
            color: "#cbd5e1",
          }}
        >
          {`NEXT_PUBLIC_SANITY_PROJECT_ID=your_project_id
NEXT_PUBLIC_SANITY_DATASET=production
NEXT_PUBLIC_SANITY_API_VERSION=2025-05-01`}
        </pre>
        <p
          style={{
            margin: 0,
            fontSize: "12px",
            lineHeight: 1.6,
            color: "#64748b",
          }}
        >
          The public portfolio remains 100% live via verified local fallback
          data while Sanity is unconfigured.
        </p>
      </section>
    </main>
  );
}

export default function StudioPage() {
  if (!isSanityConfigured) {
    return <StudioSetupNotice />;
  }

  return (
    <Suspense
      fallback={
        <div
          style={{
            minHeight: "100dvh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "#0a0d14",
            color: "#94a3b8",
            fontFamily: "ui-sans-serif, system-ui, sans-serif",
            fontSize: "13px",
          }}
        >
          Loading Sanity Studio...
        </div>
      }
    >
      <StudioClient />
    </Suspense>
  );
}
