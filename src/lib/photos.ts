/* lib/photos.ts: photo paths, the small versions, and the srcset text. */

import type { SyntheticEvent } from "react";
import { config } from "../content/config";
import type { Photo, PhotoRef } from "../content/types";
import { asset } from "./site";

/** "x.jpg" + 800 -> "x-800.jpg" */
export function sized(src: string, width: number): string {
  return src.replace(/(\.[a-z0-9]+)$/i, "-" + width + "$1");
}

export function photoUrl(photo: Photo): string {
  return asset(photo.src);
}

/** 800, 1200 and the large original, so each screen downloads about what it needs. */
export function srcsetFor(photo: Photo): string {
  const wide = Math.max(photo.w, 1201);
  return [asset(sized(photo.src, 800)) + " 800w", asset(sized(photo.src, 1200)) + " 1200w", photoUrl(photo) + " " + wide + "w"].join(", ");
}

/** All photos with their sport, in config order. */
export function allPhotos(): PhotoRef[] {
  const out: PhotoRef[] = [];
  for (const sport of config.sports) {
    sport.photos.forEach((photo, index) => out.push({ photo, sport, index }));
  }
  return out;
}

export function sportById(id: string | null): (typeof config.sports)[number] | undefined {
  if (!id) return undefined;
  return config.sports.find((s) => s.id === id);
}

export function aspect(photo: Photo): string {
  return photo.w + "/" + photo.h;
}

/** Attributes for a photo <img>. Lazy unless asked to load straight away. */
export function imgAttrs(photo: Photo, opts: { eager?: boolean; sizes?: string } = {}) {
  const useSmall = config.useSmallVersions;
  return {
    src: photoUrl(photo),
    srcSet: useSmall ? srcsetFor(photo) : undefined,
    sizes: useSmall ? (opts.sizes ?? "100vw") : undefined,
    alt: photo.alt,
    width: photo.w,
    height: photo.h,
    loading: opts.eager ? ("eager" as const) : ("lazy" as const),
    fetchPriority: opts.eager ? ("high" as const) : undefined,
    decoding: "async" as const,
    draggable: false,
    /* if a smaller file is missing, fall back to the large one instead of showing a broken image */
    onError: useSmall
      ? (e: SyntheticEvent<HTMLImageElement>) => {
          const img = e.currentTarget;
          img.removeAttribute("srcset");
          img.removeAttribute("sizes");
          img.src = photoUrl(photo);
        }
      : undefined,
  };
}
