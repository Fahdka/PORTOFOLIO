import Image from "next/image";
import {
  PortableText,
  type PortableTextComponents,
  type PortableTextProps,
} from "@portabletext/react";
import { CodeBlock } from "@/components/blog/code-block";
import {
  buildHeadingIdMap,
  extractBlockPlainText,
} from "@/lib/blog-utils";
import { escapeHtml, sanitizeLinkHref } from "@/lib/sanitize";
import type {
  BlogPortableTextNode,
  PortableTextCodeBlock,
  PortableTextImageBlock,
  PortableTextMarkDef,
  PortableTextTextBlock,
} from "@/types/portfolio";

type PortableTextRendererProps = {
  blocks: readonly BlogPortableTextNode[];
  highlightedCodeMap: Record<string, string>;
};

export function PortableTextRenderer({
  blocks,
  highlightedCodeMap,
}: PortableTextRendererProps) {
  const headingIdMap = buildHeadingIdMap(blocks);

  const components: PortableTextComponents = {
    block: {
      normal: ({ children }) => (
        <p className="text-foreground/90 my-5 text-base leading-[1.75] sm:text-[17px]">
          {children}
        </p>
      ),
      h2: ({ children, value }) => {
        const typedBlock = value as unknown as PortableTextTextBlock;
        const id =
          headingIdMap.get(typedBlock._key) ??
          extractBlockPlainText(typedBlock)
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-");
        return (
          <h2
            id={id}
            className="group font-display text-foreground mt-12 mb-4 scroll-mt-28 md:scroll-mt-32 text-2xl font-bold tracking-[-0.025em] sm:text-[26px]"
          >
            <a
              href={`#${id}`}
              className="focus-visible:ring-gold-bright rounded-sm focus-visible:ring-2 focus-visible:outline-none"
            >
              {children}
              <span
                aria-hidden="true"
                className="text-gold-text/0 group-hover:text-gold-text ml-2 font-mono text-lg transition-colors"
              >
                #
              </span>
            </a>
          </h2>
        );
      },
      h3: ({ children, value }) => {
        const typedBlock = value as unknown as PortableTextTextBlock;
        const id =
          headingIdMap.get(typedBlock._key) ??
          extractBlockPlainText(typedBlock)
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-");
        return (
          <h3
            id={id}
            className="group font-display text-foreground mt-9 mb-3 scroll-mt-28 md:scroll-mt-32 text-xl font-bold tracking-[-0.02em]"
          >
            <a
              href={`#${id}`}
              className="focus-visible:ring-gold-bright rounded-sm focus-visible:ring-2 focus-visible:outline-none"
            >
              {children}
              <span
                aria-hidden="true"
                className="text-gold-text/0 group-hover:text-gold-text ml-1.5 font-mono text-base transition-colors"
              >
                #
              </span>
            </a>
          </h3>
        );
      },
      h4: ({ children }) => (
        <h4 className="font-display text-foreground mt-7 mb-2 text-lg font-semibold">
          {children}
        </h4>
      ),
      blockquote: ({ children }) => (
        <blockquote className="border-gold-core/30 bg-surface/75 text-foreground/90 my-7 rounded-2xl border p-5 text-base leading-[1.7] italic backdrop-blur-sm">
          <div className="text-gold-text mb-1 font-mono text-xs not-italic">
            “
          </div>
          {children}
        </blockquote>
      ),
    },
    list: {
      bullet: ({ children }) => (
        <ul className="text-foreground/90 my-5 ml-5 list-disc space-y-2.5 text-base leading-[1.7] marker:text-[var(--gold-text)]">
          {children}
        </ul>
      ),
      number: ({ children }) => (
        <ol className="text-foreground/90 my-5 ml-5 list-decimal space-y-2.5 text-base leading-[1.7] marker:font-mono marker:text-sm marker:font-semibold marker:text-[var(--gold-text)]">
          {children}
        </ol>
      ),
    },
    listItem: {
      bullet: ({ children }) => <li className="pl-1">{children}</li>,
      number: ({ children }) => <li className="pl-1">{children}</li>,
    },
    marks: {
      strong: ({ children }) => (
        <strong className="text-foreground font-semibold">{children}</strong>
      ),
      em: ({ children }) => <em className="italic">{children}</em>,
      code: ({ children }) => (
        <code className="border-border-subtle bg-surface text-gold-text rounded-md border px-1.5 py-0.5 font-mono text-[0.86em]">
          {children}
        </code>
      ),
      link: ({ children, value }) => {
        const def = value as PortableTextMarkDef | undefined;
        const href = sanitizeLinkHref(def?.href);
        const isExternal =
          Boolean(def?.openInNewTab) ||
          href.startsWith("http://") ||
          href.startsWith("https://");

        return (
          <a
            href={href}
            target={isExternal ? "_blank" : undefined}
            rel={isExternal ? "noopener noreferrer" : undefined}
            className="text-blue-600 underline decoration-blue-500/40 underline-offset-4 transition-colors hover:decoration-blue-500 dark:text-sky-400 dark:decoration-sky-400/40 dark:hover:decoration-sky-400"
          >
            {children}
          </a>
        );
      },
    },
    types: {
      codeBlock: ({ value }) => {
        const block = value as PortableTextCodeBlock;
        const html =
          highlightedCodeMap[block._key] ??
          `<pre class="shiki"><code>${escapeHtml(block.code)}</code></pre>`;
        return (
          <CodeBlock
            code={block.code}
            language={block.language}
            filename={block.filename}
            highlightedHtml={html}
          />
        );
      },
      image: ({ value }) => {
        const image = value as PortableTextImageBlock;
        if (!image.url) return null;

        const hasDimensions =
          typeof image.width === "number" &&
          typeof image.height === "number" &&
          image.width > 0 &&
          image.height > 0;

        return (
          <figure className="my-8 space-y-2.5">
            <div className="border-border-strong bg-surface relative overflow-hidden rounded-2xl border">
              {hasDimensions ? (
                <Image
                  src={image.url}
                  alt={image.alt || image.caption || "Article illustration"}
                  width={image.width}
                  height={image.height}
                  sizes="(max-width: 1024px) 100vw, 720px"
                  className="h-auto w-full object-cover"
                />
              ) : (
                <div className="relative aspect-[16/9] w-full">
                  <Image
                    src={image.url}
                    alt={image.alt || image.caption || "Article illustration"}
                    fill
                    sizes="(max-width: 1024px) 100vw, 720px"
                    className="object-cover"
                  />
                </div>
              )}
            </div>
            {image.caption && (
              <figcaption className="text-muted text-center font-mono text-xs">
                {image.caption}
              </figcaption>
            )}
          </figure>
        );
      },
    },
  };

  return (
    <PortableText
      value={blocks as unknown as PortableTextProps["value"]}
      components={components}
    />
  );
}
