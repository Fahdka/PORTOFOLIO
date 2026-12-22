import { Terminal } from "lucide-react";
import { CopyCodeButton } from "@/components/blog/copy-code-button";

type CodeBlockProps = {
  code: string;
  language?: string;
  filename?: string;
  highlightedHtml: string;
};

export function CodeBlock({
  code,
  language = "text",
  filename,
  highlightedHtml,
}: CodeBlockProps) {
  return (
    <figure className="border-border-strong bg-surface/90 my-7 overflow-hidden rounded-2xl border shadow-sm backdrop-blur-sm">
      <figcaption className="border-border-subtle bg-canvas/75 flex items-center justify-between gap-3 border-b px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="hidden items-center gap-1.5 sm:flex" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400/65" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400/65" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/65" />
          </span>
          <Terminal
            className="text-gold-text h-3.5 w-3.5 shrink-0 sm:hidden"
            aria-hidden="true"
          />
          <span className="text-foreground/90 truncate font-mono text-xs font-medium">
            {filename || language}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {filename && (
            <span className="border-border-subtle bg-surface text-muted hidden rounded-md border px-2 py-0.5 font-mono text-[10px] uppercase sm:inline-flex">
              {language}
            </span>
          )}
          <CopyCodeButton code={code} />
        </div>
      </figcaption>

      <div
        className="shiki-container overflow-x-auto p-4 font-mono text-[13px] leading-[1.65] sm:p-5"
        dangerouslySetInnerHTML={{ __html: highlightedHtml }}
      />
    </figure>
  );
}
