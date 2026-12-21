export function AmbientBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden select-none"
    >
      <div
        className="bg-architectural-grid absolute inset-0"
        style={{
          maskImage:
            "radial-gradient(ellipse 92% 86% at 50% 35%, #000 58%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 92% 86% at 50% 35%, #000 58%, transparent 100%)",
        }}
      />

      <div
        className="absolute inset-x-0 -top-24 h-[680px] transform-gpu"
        style={{ background: "var(--aurora-primary)" }}
      />

      <div
        className="absolute inset-0 transform-gpu"
        style={{ background: "var(--aurora-secondary)" }}
      />
    </div>
  );
}
