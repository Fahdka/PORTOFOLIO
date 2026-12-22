import { parseSafeHttpUrl } from "@/lib/media-embed";

/**
 * Escape all HTML-significant characters to prevent injection inside email HTML templates
 * and fallback code blocks.
 */
export function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/**
 * Remove ASCII control characters (and CRLF by default) to prevent header injection
 * and log/redirect spoofing.
 */
export function stripControlChars(
  value: string,
  options?: { preserveNewlines?: boolean }
): string {
  if (options?.preserveNewlines) {
    return value
      .replace(/\r\n?/g, "\n")
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u2028\u2029]/g, "")
      .trim();
  }

  return value
    .replace(/[\r\n\u0000-\u001F\u007F\u2028\u2029]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Safely serialize structured data for inline `<script type="application/ld+json">` tags,
 * preventing `</script>` breakout and HTML entity interpretation.
 */
export function safeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

/**
 * Strictly verify that an incoming request declares `Content-Type: application/json`
 * (allowing optional parameters such as `; charset=utf-8`).
 */
export function enforceJsonContentType(request: Request): boolean {
  const rawContentType = request.headers.get("content-type");
  if (!rawContentType) return false;

  const mediaType = rawContentType.split(";")[0]?.trim().toLowerCase();
  return mediaType === "application/json";
}

export type ReadBodyLimitResult =
  | {
      readonly ok: true;
      readonly text: string;
      readonly byteLength: number;
    }
  | {
      readonly ok: false;
      readonly status: 413 | 400;
      readonly reason: "too_large" | "read_error";
    };

/**
 * Read a request body as UTF-8 text while enforcing a hard byte cap BEFORE parsing.
 * Checks both the declared `Content-Length` header and actual streamed bytes to resist
 * chunked-transfer or spoofed-length payload floods.
 */
export async function readBodyWithLimit(
  request: Request,
  maxBytes: number
): Promise<ReadBodyLimitResult> {
  const declaredLength = request.headers.get("content-length");
  if (declaredLength !== null) {
    const parsedLength = Number(declaredLength);
    if (Number.isFinite(parsedLength) && parsedLength > maxBytes) {
      return {
        ok: false,
        status: 413,
        reason: "too_large",
      };
    }
  }

  if (!request.body) {
    return {
      ok: true,
      text: "",
      byteLength: 0,
    };
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;

      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        await reader.cancel().catch(() => undefined);
        return {
          ok: false,
          status: 413,
          reason: "too_large",
        };
      }

      chunks.push(value);
    }
  } catch {
    return {
      ok: false,
      status: 400,
      reason: "read_error",
    };
  }

  const combined = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }

  const text = new TextDecoder("utf-8").decode(combined);
  return {
    ok: true,
    text,
    byteLength: totalBytes,
  };
}

/**
 * Sanitize link hrefs from CMS Portable Text so `javascript:`, `data:`, `vbscript:`,
 * or protocol-relative URLs cannot execute.
 */
export function sanitizeLinkHref(raw: string | null | undefined): string {
  const trimmed = raw?.trim();
  if (!trimmed || /[\u0000-\u001F\u007F]/.test(trimmed)) {
    return "#";
  }

  if (trimmed.startsWith("#")) {
    return trimmed;
  }

  // Allow safe internal root-relative paths, reject protocol-relative `//evil.com`
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed;
  }

  if (/^mailto:[^\s<>"]+$/i.test(trimmed)) {
    return trimmed;
  }

  const safeHttp = parseSafeHttpUrl(trimmed);
  return safeHttp ? safeHttp.toString() : "#";
}
