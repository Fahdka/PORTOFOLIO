const YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "youtube-nocookie.com",
  "www.youtube-nocookie.com",
]);

const VIMEO_HOSTS = new Set(["vimeo.com", "www.vimeo.com"]);
const LOOM_HOSTS = new Set(["loom.com", "www.loom.com"]);
const FIGMA_HOSTS = new Set(["figma.com", "www.figma.com", "embed.figma.com"]);

const YOUTUBE_ID_RE = /^[A-Za-z0-9_-]{11}$/;
const VIMEO_ID_RE = /^\d+$/;
const LOOM_ID_RE = /^[a-f0-9]+$/i;

/**
 * Strictly parse an HTTP/HTTPS URL while rejecting `javascript:`, `data:`, `vbscript:`,
 * control characters, and embedded credentials (`user:pass@host`).
 */
export function parseSafeHttpUrl(
  raw: string | null | undefined
): URL | null {
  const trimmed = raw?.trim();
  if (!trimmed) return null;

  // Reject ASCII control characters that can confuse URL parsers or headers
  if (/[\u0000-\u001F\u007F]/.test(trimmed)) {
    return null;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
    if (parsed.username || parsed.password) {
      return null;
    }
    if (!parsed.hostname) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function sanitizeHttpUrl(
  raw: string | null | undefined
): string | null {
  const parsed = parseSafeHttpUrl(raw);
  return parsed ? parsed.toString() : null;
}

export type ParsedVideoEmbed = {
  provider: "youtube" | "vimeo" | "loom" | "direct";
  embedUrl: string;
};

export function parseVideoEmbed(rawUrl: string): ParsedVideoEmbed | null {
  const parsed = parseSafeHttpUrl(rawUrl);
  if (!parsed) return null;

  const host = parsed.hostname.toLowerCase();
  const segments = parsed.pathname.split("/").filter(Boolean);

  if (host === "youtu.be") {
    const id = segments[0] ?? "";
    if (YOUTUBE_ID_RE.test(id)) {
      return {
        provider: "youtube",
        embedUrl: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1`,
      };
    }
    return null;
  }

  if (YOUTUBE_HOSTS.has(host)) {
    let id = "";
    if (parsed.pathname === "/watch") {
      id = parsed.searchParams.get("v") ?? "";
    } else if (
      (segments[0] === "embed" ||
        segments[0] === "shorts" ||
        segments[0] === "live") &&
      segments[1]
    ) {
      id = segments[1];
    }

    if (YOUTUBE_ID_RE.test(id)) {
      return {
        provider: "youtube",
        embedUrl: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1`,
      };
    }
    return null;
  }

  if (VIMEO_HOSTS.has(host)) {
    const candidate = segments[segments.length - 1] ?? "";
    if (VIMEO_ID_RE.test(candidate)) {
      return {
        provider: "vimeo",
        embedUrl: `https://player.vimeo.com/video/${candidate}?autoplay=1&dnt=1`,
      };
    }
    return null;
  }

  if (host === "player.vimeo.com" && segments[0] === "video") {
    const candidate = segments[1] ?? "";
    if (VIMEO_ID_RE.test(candidate)) {
      return {
        provider: "vimeo",
        embedUrl: `https://player.vimeo.com/video/${candidate}?autoplay=1&dnt=1`,
      };
    }
    return null;
  }

  if (LOOM_HOSTS.has(host)) {
    if (
      (segments[0] === "share" || segments[0] === "embed") &&
      segments[1] &&
      LOOM_ID_RE.test(segments[1])
    ) {
      return {
        provider: "loom",
        embedUrl: `https://www.loom.com/embed/${segments[1]}?autoplay=1`,
      };
    }
    return null;
  }

  const lowerPath = parsed.pathname.toLowerCase();
  if (
    parsed.protocol === "https:" &&
    (lowerPath.endsWith(".mp4") ||
      lowerPath.endsWith(".webm") ||
      lowerPath.endsWith(".ogg") ||
      host === "cdn.sanity.io")
  ) {
    return {
      provider: "direct",
      embedUrl: parsed.toString(),
    };
  }

  return null;
}

export function buildFigmaEmbedUrl(
  rawUrl: string | null | undefined
): { shareUrl: string; embedUrl: string } | null {
  const parsed = parseSafeHttpUrl(rawUrl);
  if (!parsed) return null;

  const host = parsed.hostname.toLowerCase();
  if (!FIGMA_HOSTS.has(host)) {
    return null;
  }

  if (host === "embed.figma.com") {
    if (!parsed.pathname || parsed.pathname === "/") {
      return null;
    }
    const embedUrl = `https://embed.figma.com${parsed.pathname}${parsed.search}`;
    return {
      shareUrl: `${embedUrl}${parsed.hash}`,
      embedUrl,
    };
  }

  const canonicalShareUrl = `https://www.figma.com${parsed.pathname}${parsed.search}${parsed.hash}`;

  if (parsed.pathname === "/embed" || parsed.pathname.startsWith("/embed/")) {
    return {
      shareUrl: canonicalShareUrl,
      embedUrl: `https://www.figma.com${parsed.pathname}${parsed.search}`,
    };
  }

  return {
    shareUrl: canonicalShareUrl,
    embedUrl: `https://www.figma.com/embed?embed_host=share&url=${encodeURIComponent(canonicalShareUrl)}`,
  };
}
