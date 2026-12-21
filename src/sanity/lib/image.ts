import {
  createImageUrlBuilder,
  type SanityImageSource,
} from "@sanity/image-url";
import { isSanityConfigured, sanityDataset, sanityProjectId } from "../env";

export type ImageUrlOptions = {
  width?: number;
  height?: number;
  quality?: number;
};

const imageBuilder = isSanityConfigured
  ? createImageUrlBuilder({
      projectId: sanityProjectId,
      dataset: sanityDataset,
    })
  : null;

export function urlForImage(
  source: SanityImageSource | null | undefined,
  options?: ImageUrlOptions
): string | null {
  if (!imageBuilder || !source) {
    return null;
  }

  try {
    let builder = imageBuilder.image(source).auto("format");

    if (options?.width) {
      builder = builder.width(options.width);
    }

    if (options?.height) {
      builder = builder.height(options.height);
    }

    if (options?.quality) {
      builder = builder.quality(options.quality);
    }

    const url = builder.url();
    return typeof url === "string" && url.length > 0 ? url : null;
  } catch {
    return null;
  }
}
