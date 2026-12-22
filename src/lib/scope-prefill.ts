export const SCOPE_PREFILL_STORAGE_KEY = "fahdka_scope_prefill";
export const SCOPE_PREFILL_EVENT = "fahdka:scope-prefill";

const MAX_PREFILL_AGE_MS = 30 * 60 * 1000;

export interface ScopePrefillPayload {
  subject: string;
  message: string;
  summaryLabel: string;
  createdAt: number;
}

export function saveScopePrefill(
  payload: Omit<ScopePrefillPayload, "createdAt">
): void {
  if (typeof window === "undefined") return;

  try {
    const fullPayload: ScopePrefillPayload = {
      ...payload,
      createdAt: Date.now(),
    };
    window.sessionStorage.setItem(
      SCOPE_PREFILL_STORAGE_KEY,
      JSON.stringify(fullPayload)
    );
    window.dispatchEvent(new CustomEvent(SCOPE_PREFILL_EVENT));
  } catch {
    // Ignore storage quota or privacy-mode restrictions
  }
}

export function consumeScopePrefill(): ScopePrefillPayload | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.sessionStorage.getItem(SCOPE_PREFILL_STORAGE_KEY);
    if (!raw) return null;

    window.sessionStorage.removeItem(SCOPE_PREFILL_STORAGE_KEY);

    const parsed = JSON.parse(raw) as Partial<ScopePrefillPayload>;
    if (
      typeof parsed.subject !== "string" ||
      typeof parsed.message !== "string" ||
      typeof parsed.summaryLabel !== "string" ||
      typeof parsed.createdAt !== "number"
    ) {
      return null;
    }

    if (Date.now() - parsed.createdAt > MAX_PREFILL_AGE_MS) {
      return null;
    }

    return {
      subject: parsed.subject.slice(0, 140),
      message: parsed.message.slice(0, 2000),
      summaryLabel: parsed.summaryLabel.slice(0, 180),
      createdAt: parsed.createdAt,
    };
  } catch {
    return null;
  }
}
