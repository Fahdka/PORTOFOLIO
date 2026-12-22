"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useLenis } from "lenis/react";
import {
  ExternalLink,
  Layers,
  Maximize2,
  Pause,
  Play,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useTranslations } from "next-intl";
import type { AppLocale } from "@/i18n/routing";
import {
  buildFigmaEmbedUrl,
  parseVideoEmbed,
  sanitizeHttpUrl,
} from "@/lib/media-embed";
import { motionSprings } from "@/lib/motion";
import {
  localize,
  type ProjectGalleryImage,
  type ProjectShowcaseAudio,
  type ProjectShowcaseFigma,
  type ProjectShowcaseGalleryImage,
  type ProjectShowcaseItem,
  type ProjectShowcaseVideo,
} from "@/types/portfolio";

type ProjectMediaShowcaseProps = {
  showcaseItems?: readonly ProjectShowcaseItem[];
  legacyGallery?: readonly ProjectGalleryImage[];
  projectTitle: string;
  locale: AppLocale;
};

type LightboxImage = {
  url: string;
  alt: string;
  caption?: string;
};

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

function VideoFacadeCard({
  item,
  locale,
}: {
  item: ProjectShowcaseVideo;
  locale: AppLocale;
}) {
  const t = useTranslations("CaseStudy");
  const [playing, setPlaying] = useState(false);
  const parsed = parseVideoEmbed(item.videoUrl);
  const title = localize(item.title, locale);
  const caption = item.caption ? localize(item.caption, locale) : undefined;

  if (!parsed) return null;

  return (
    <figure className="border-border-subtle bg-surface/85 overflow-hidden rounded-2xl border backdrop-blur-sm md:col-span-2">
      <div className="bg-canvas relative aspect-video w-full">
        {playing ? (
          parsed.provider === "direct" ? (
            <video
              src={parsed.embedUrl}
              poster={item.posterUrl ?? undefined}
              controls
              autoPlay
              playsInline
              className="h-full w-full object-contain"
            />
          ) : (
            <iframe
              src={parsed.embedUrl}
              title={title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"
              className="h-full w-full border-0"
            />
          )
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            aria-label={`${t("playVideo")}: ${title}`}
            data-cursor="view"
            className="group focus-visible:ring-gold-bright relative flex h-full w-full cursor-pointer flex-col items-center justify-center gap-4 overflow-hidden p-6 text-center outline-none focus-visible:ring-2 focus-visible:outline-none"
          >
            {item.posterUrl && (
              <Image
                src={item.posterUrl}
                alt={title}
                fill
                sizes="(max-width: 1024px) 100vw, 960px"
                className="object-cover opacity-60 transition-transform duration-500 group-hover:scale-[1.03]"
              />
            )}
            <div
              aria-hidden="true"
              className="from-canvas/80 via-canvas/45 to-canvas/80 absolute inset-0 bg-gradient-to-t"
            />
            <span className="cta-luminous-gold gold-glow relative z-10 flex h-16 w-16 items-center justify-center rounded-full transition-transform group-hover:scale-105">
              <Play
                className="ml-0.5 h-6 w-6 fill-current"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </span>
            <div className="relative z-10 space-y-1">
              <p className="font-display text-foreground text-base font-bold sm:text-lg">
                {title}
              </p>
              <p className="text-muted font-sans text-xs">
                {t("videoFacadeNote")}
              </p>
            </div>
          </button>
        )}
      </div>
      {(title || caption) && (
        <figcaption className="border-border-subtle flex flex-wrap items-baseline justify-between gap-2 border-t px-4 py-3">
          <span className="text-foreground font-sans text-xs font-semibold">
            {title}
          </span>
          {caption && (
            <span className="text-muted font-sans text-[11px]">{caption}</span>
          )}
        </figcaption>
      )}
    </figure>
  );
}

function AudioPlayerCard({
  item,
  locale,
}: {
  item: ProjectShowcaseAudio;
  locale: AppLocale;
}) {
  const t = useTranslations("CaseStudy");
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const title = localize(item.title, locale);
  const caption = item.caption ? localize(item.caption, locale) : undefined;
  const safeAudioUrl = sanitizeHttpUrl(item.audioUrl);

  if (!safeAudioUrl) return null;

  const togglePlay = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      try {
        await audio.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    const audio = audioRef.current;
    if (!audio) return;
    const nextMuted = !audio.muted;
    audio.muted = nextMuted;
    setIsMuted(nextMuted);
  };

  const handleSeek = (event: React.ChangeEvent<HTMLInputElement>) => {
    const audio = audioRef.current;
    const nextTime = Number(event.target.value);
    if (!audio || !Number.isFinite(nextTime)) return;
    audio.currentTime = nextTime;
    setCurrentTime(nextTime);
  };

  const progressPct =
    duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div className="border-border-subtle bg-surface/85 flex flex-col gap-4 rounded-2xl border p-5 backdrop-blur-sm md:col-span-2">
      <audio
        ref={audioRef}
        src={safeAudioUrl}
        preload="metadata"
        onLoadedMetadata={(event) => {
          setDuration(event.currentTarget.duration || 0);
        }}
        onTimeUpdate={(event) => {
          setCurrentTime(event.currentTarget.currentTime || 0);
        }}
        onEnded={() => {
          setIsPlaying(false);
          setCurrentTime(0);
        }}
        onPause={() => setIsPlaying(false)}
        onPlay={() => setIsPlaying(true)}
      />

      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-display text-foreground text-base font-bold tracking-[-0.02em]">
          {title}
        </h3>
        {caption && (
          <p className="text-muted font-sans text-xs">{caption}</p>
        )}
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => {
            void togglePlay();
          }}
          aria-label={isPlaying ? t("audioPause") : t("audioPlay")}
          data-cursor="pointer"
          className="cta-luminous-gold gold-glow tactile-press focus-visible:ring-gold-bright flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full focus-visible:ring-2 focus-visible:outline-none"
        >
          {isPlaying ? (
            <Pause
              className="h-4 w-4 fill-current"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          ) : (
            <Play
              className="ml-0.5 h-4 w-4 fill-current"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          )}
        </button>

        <div className="relative flex flex-1 items-center">
          <div className="bg-border-subtle pointer-events-none h-1.5 w-full overflow-hidden rounded-full">
            <div
              className="from-blue-mid via-blue-end to-gold-bright h-full rounded-full bg-gradient-to-r"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <input
            type="range"
            min={0}
            max={duration || 100}
            step={0.1}
            value={Math.min(currentTime, duration || 100)}
            onChange={handleSeek}
            aria-label={title}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          />
        </div>

        <span className="text-muted font-display shrink-0 text-[11px] font-medium tabular-nums tracking-tight">
          {formatTime(currentTime)} / {formatTime(duration)}
        </span>

        <button
          type="button"
          onClick={toggleMute}
          aria-label={isMuted ? t("audioUnmute") : t("audioMute")}
          className="border-border-subtle bg-canvas/80 text-muted hover:text-foreground focus-visible:ring-gold-bright tactile-press flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border focus-visible:ring-2 focus-visible:outline-none"
        >
          {isMuted ? (
            <VolumeX className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          ) : (
            <Volume2 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          )}
        </button>
      </div>
    </div>
  );
}

function FigmaFacadeCard({
  item,
  locale,
}: {
  item: ProjectShowcaseFigma;
  locale: AppLocale;
}) {
  const t = useTranslations("CaseStudy");
  const [loaded, setLoaded] = useState(false);

  const title = localize(item.title, locale);
  const caption = item.caption ? localize(item.caption, locale) : undefined;
  const safeFigma =
    buildFigmaEmbedUrl(item.shareUrl) ?? buildFigmaEmbedUrl(item.embedUrl);

  if (!safeFigma) return null;

  return (
    <figure className="border-border-subtle bg-surface/85 overflow-hidden rounded-2xl border backdrop-blur-sm md:col-span-2">
      {loaded ? (
        <div className="bg-canvas relative aspect-[16/10] w-full">
          <iframe
            src={safeFigma.embedUrl}
            title={title}
            allowFullScreen
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            sandbox="allow-scripts allow-same-origin allow-pointer-lock allow-popups allow-forms"
            className="h-full w-full border-0"
          />
        </div>
      ) : (
        <div className="bg-canvas bg-micro-dot-matrix flex min-h-[260px] flex-col items-center justify-center gap-4 p-8 text-center">
          <span className="border-blue-500/30 bg-blue-500/10 flex h-12 w-12 items-center justify-center rounded-2xl border">
            <Layers
              className="h-6 w-6 text-blue-600 dark:text-blue-400"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </span>
          <div className="max-w-md space-y-1.5">
            <h3 className="font-display text-foreground text-lg font-bold tracking-[-0.02em]">
              {title}
            </h3>
            <p className="text-muted font-sans text-xs leading-relaxed">
              {caption ?? t("figmaFacadeNote")}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => setLoaded(true)}
              data-cursor="pointer"
              className="cta-luminous-gold gold-glow tactile-press focus-visible:ring-gold-bright inline-flex h-10 cursor-pointer items-center gap-2 rounded-full px-5 font-sans text-xs font-semibold focus-visible:ring-2 focus-visible:outline-none"
            >
              <span>{t("figmaLoad")}</span>
            </button>
            <a
              href={safeFigma.shareUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="pointer"
              className="border-border-strong bg-surface/90 text-foreground hover:border-gold-core/50 tactile-press focus-visible:ring-gold-bright inline-flex h-10 items-center gap-2 rounded-full border px-4 font-sans text-xs font-medium focus-visible:ring-2 focus-visible:outline-none"
            >
              <span>{t("figmaOpen")}</span>
              <ExternalLink
                className="h-3.5 w-3.5"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </a>
          </div>
        </div>
      )}

      <figcaption className="border-border-subtle flex flex-wrap items-center justify-between gap-2 border-t px-4 py-3">
        <span className="text-foreground font-sans text-xs font-semibold">
          {title}
        </span>
        <div className="flex items-center gap-3">
          {loaded && (
            <button
              type="button"
              onClick={() => setLoaded(false)}
              className="text-muted hover:text-foreground cursor-pointer font-sans text-xs font-medium"
            >
              {t("figmaUnload")}
            </button>
          )}
          <a
            href={safeFigma.shareUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-gold-text inline-flex items-center gap-1 font-sans text-xs font-medium hover:underline"
          >
            <span>{t("figmaOpen")}</span>
            <ExternalLink
              className="h-3 w-3"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </a>
        </div>
      </figcaption>
    </figure>
  );
}

export function ProjectMediaShowcase({
  showcaseItems,
  legacyGallery,
  projectTitle,
  locale,
}: ProjectMediaShowcaseProps) {
  const t = useTranslations("CaseStudy");
  const reducedMotion = Boolean(useReducedMotion());
  const lenis = useLenis();
  const [lightboxImage, setLightboxImage] = useState<LightboxImage | null>(
    null
  );

  useEffect(() => {
    if (!lightboxImage) return;

    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    lenis?.stop();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setLightboxImage(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      lenis?.start();
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [lenis, lightboxImage]);

  const normalizedItems: readonly ProjectShowcaseItem[] =
    showcaseItems && showcaseItems.length > 0
      ? showcaseItems
      : (legacyGallery ?? []).map(
          (img, index): ProjectShowcaseGalleryImage => ({
            id: `legacy-img-${index + 1}`,
            type: "galleryImage",
            url: img.url,
            alt: img.alt,
            caption: img.caption,
          })
        );

  if (normalizedItems.length === 0) {
    return null;
  }

  return (
    <>
      <section className="mt-14 space-y-5" aria-labelledby="showcase-heading">
        <h2
          id="showcase-heading"
          className="text-gold-text font-sans text-xs font-semibold tracking-wider uppercase"
        >
          {showcaseItems && showcaseItems.length > 0
            ? t("showcaseHeading")
            : t("galleryHeading")}
        </h2>

        <div className="grid gap-5 md:grid-cols-2">
          {normalizedItems.map((item) => {
            if (item.type === "galleryImage") {
              const alt = item.alt
                ? localize(item.alt, locale)
                : projectTitle;
              const caption = item.caption
                ? localize(item.caption, locale)
                : undefined;

              return (
                <figure
                  key={item.id}
                  className="border-border-subtle bg-surface/85 overflow-hidden rounded-2xl border backdrop-blur-sm"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxImage({ url: item.url, alt, caption })
                    }
                    aria-label={`${t("zoomImage")}: ${alt}`}
                    data-cursor="view"
                    className="group bg-canvas focus-visible:ring-gold-bright relative block aspect-[16/10] w-full cursor-pointer overflow-hidden outline-none focus-visible:ring-2 focus-visible:outline-none"
                  >
                    <Image
                      src={item.url}
                      alt={alt}
                      fill
                      sizes="(max-width: 768px) 100vw, 480px"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    <span
                      aria-hidden="true"
                      className="bg-glass border-border-subtle text-foreground absolute right-3 bottom-3 inline-flex h-8 w-8 items-center justify-center rounded-full border opacity-0 backdrop-blur-md transition-opacity group-hover:opacity-100"
                    >
                      <Maximize2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </span>
                  </button>
                  {caption && (
                    <figcaption className="text-muted px-4 py-3 font-sans text-[11px]">
                      {caption}
                    </figcaption>
                  )}
                </figure>
              );
            }

            if (item.type === "videoShowcase") {
              return (
                <VideoFacadeCard key={item.id} item={item} locale={locale} />
              );
            }

            if (item.type === "audioShowcase") {
              return (
                <AudioPlayerCard key={item.id} item={item} locale={locale} />
              );
            }

            return (
              <FigmaFacadeCard key={item.id} item={item} locale={locale} />
            );
          })}
        </div>
      </section>

      {/* Gallery Image Lightbox */}
      <AnimatePresence>
        {lightboxImage && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={lightboxImage.alt}
            data-lenis-prevent
            initial={reducedMotion ? undefined : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setLightboxImage(null)}
            className="fixed inset-0 z-[90] flex items-center justify-center overscroll-contain bg-black/80 p-4 backdrop-blur-sm sm:p-6"
          >
            <motion.div
              data-lenis-prevent
              initial={
                reducedMotion ? undefined : { opacity: 0, scale: 0.96, y: 10 }
              }
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={
                reducedMotion ? undefined : { opacity: 0, scale: 0.96, y: 8 }
              }
              transition={motionSprings.smooth}
              onClick={(event) => event.stopPropagation()}
              className="border-border-strong bg-surface relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border shadow-2xl"
            >
              <div className="border-border-subtle flex items-center justify-between gap-4 border-b px-5 py-3.5">
                <p className="text-foreground truncate font-sans text-sm font-semibold">
                  {lightboxImage.caption ?? lightboxImage.alt}
                </p>
                <button
                  type="button"
                  onClick={() => setLightboxImage(null)}
                  aria-label={t("closeLightbox")}
                  className="border-border-subtle bg-canvas text-foreground hover:border-gold-core/50 tactile-press focus-visible:ring-gold-bright flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border focus-visible:ring-2 focus-visible:outline-none"
                >
                  <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                </button>
              </div>
              <div className="bg-canvas relative aspect-[16/10] w-full">
                <Image
                  src={lightboxImage.url}
                  alt={lightboxImage.alt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 896px"
                  className="object-contain"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
