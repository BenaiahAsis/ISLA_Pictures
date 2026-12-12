"use client";

import Image from "next/image";
import { useState, type CSSProperties } from "react";

export type PhotoData = {
  src: string;
  width: number;
  height: number;
  blur?: string | null;
  alt?: string | null;
};

type Props = {
  photo?: PhotoData | null;
  alt?: string;
  /** Responsive sizes hint for next/image, e.g. "(max-width: 960px) 100vw, 50vw" */
  sizes?: string;
  priority?: boolean;
  className?: string;
  style?: CSSProperties;
};

/**
 * The prototype's `.ph` box: warm gradient while loading, blurred preview,
 * then the photo fades in. Falls back to a labelled gradient if it fails.
 * The box is sized by its parent/CSS (aspect-ratio classes); the image fills it.
 */
export function Photo({ photo, alt, sizes = "100vw", priority, className = "", style }: Props) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(!photo);

  return (
    <div className={`ph ${failed ? "fail" : ""} ${className}`} style={style}>
      {photo?.blur && !loaded && !failed && (
        <div className="blur" style={{ backgroundImage: `url(${photo.blur})` }} aria-hidden="true" />
      )}
      {photo && !failed && (
        <Image
          src={photo.src}
          alt={alt ?? photo.alt ?? ""}
          fill
          sizes={sizes}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : undefined}
          className={loaded ? "in" : ""}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}
