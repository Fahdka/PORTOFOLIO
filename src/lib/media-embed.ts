export function sanitizeHttpUrl(
  raw: string | null | undefined
): string | null {
  const trimmed = raw?.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export type ParsedVideoEmbed = {
  provider: "youtube" | "vimeo" | "loom" | "direct";
  embedUrl: string;
};

const YOUTUBE_ID_RE = /^[A-Za-z0-9_-]{11}$/;
const VIMEO_ID_RE = /^\d+$/;
const LOOM_ID_RE = /^[a-f0-9]+$/i;

export function parseVideoEmbed(rawUrl: string): ParsedVideoEmbed | null {
  const safeUrl = sanitizeHttpUrl(rawUrl);
  if (!safeUrl) return null;

  let parsed: URL;
  try {
    parsed = new URL(safeUrl);
  } catch {
    return null;
  }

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

  if (
    host === "youtube.com" ||
    host === "www.youtube.com" ||
    host === "m.youtube.com" ||
    host === "youtube-nocookie.com" ||
    host === "www.youtube-nocookie.com"
  ) {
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

  if (host === "vimeo.com" || host === "www.vimeo.com") {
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

  if (host === "loom.com" || host === "www.loom.com") {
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
    lowerPath.endsWith(".mp4") ||
    lowerPath.endsWith(".webm") ||
    lowerPath.endsWith(".ogg") ||
    host === "cdn.sanity.io"
  ) {
    return {
      provider: "direct",
      embedUrl: safeUrl,
    };
  }

  return null;
}

export function buildFigmaEmbedUrl(
  rawUrl: string | null | undefined
): { shareUrl: string; embedUrl: string } | null {
  const safeUrl = sanitizeHttpUrl(rawUrl);
  if (!safeUrl) return null;

  let parsed: URL;
  try {
    parsed = new URL(safeUrl);
  } catch {
    return null;
  }

  const host = parsed.hostname.toLowerCase();
  if (host !== "figma.com" && host !== "www.figma.com") {
    return null;
  }

  if (parsed.pathname.startsWith("/embed")) {
    return {
      shareUrl: safeUrl,
      embedUrl: safeUrl,
    };
  }

  return {
    shareUrl: safeUrl,
    embedUrl: `https://www.figma.com/embed?embed_host=share&url=${encodeURIComponent(safeUrl)}`,
  };
}
