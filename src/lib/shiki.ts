import { cacheLife } from "next/cache";
import { codeToHtml, type BundledLanguage } from "shiki";
import type { BlogPortableTextNode } from "@/types/portfolio";

const ALLOWED_LANGUAGES: Readonly<Record<string, BundledLanguage>> = {
  typescript: "typescript",
  ts: "typescript",
  tsx: "tsx",
  javascript: "javascript",
  js: "javascript",
  jsx: "jsx",
  bash: "bash",
  sh: "bash",
  shell: "bash",
  sql: "sql",
  graphql: "graphql",
  gql: "graphql",
  json: "json",
  yaml: "yaml",
  yml: "yaml",
  css: "css",
  html: "html",
  python: "python",
  py: "python",
};

function escapeHtml(raw: string): string {
  return raw
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function resolveLanguage(language?: string): BundledLanguage | "text" {
  if (!language) return "text";
  const key = language.trim().toLowerCase();
  return ALLOWED_LANGUAGES[key] ?? "text";
}

export async function highlightCode(
  code: string,
  language?: string
): Promise<string> {
  "use cache";
  cacheLife("max");

  const resolvedLang = resolveLanguage(language);

  if (resolvedLang === "text") {
    return `<pre class="shiki"><code>${escapeHtml(code)}</code></pre>`;
  }

  try {
    return await codeToHtml(code, {
      lang: resolvedLang,
      themes: {
        light: "github-light",
        dark: "github-dark-default",
      },
      defaultColor: false,
    });
  } catch (error) {
    console.warn(
      `[shiki] Failed to highlight language "${resolvedLang}":`,
      error instanceof Error ? error.message : String(error)
    );
    return `<pre class="shiki"><code>${escapeHtml(code)}</code></pre>`;
  }
}

export async function highlightBlocksCodeMap(
  blocks: readonly BlogPortableTextNode[]
): Promise<Record<string, string>> {
  const codeBlocks = blocks.filter(
    (node): node is Extract<BlogPortableTextNode, { _type: "codeBlock" }> =>
      node._type === "codeBlock"
  );

  if (codeBlocks.length === 0) {
    return {};
  }

  const entries = await Promise.all(
    codeBlocks.map(async (node) => {
      const html = await highlightCode(node.code, node.language);
      return [node._key, html] as const;
    })
  );

  return Object.fromEntries(entries);
}
