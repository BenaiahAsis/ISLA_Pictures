import Link from "next/link";
import { ViewTransition } from "react";
import { Arrow } from "@/components/icons";
import { Photo } from "@/components/Photo";
import { cardRatio, shortPlace } from "@/lib/format";
import type { AlbumSummary } from "@/lib/data/types";

/** The prototype's `.story` card: photo, hover "View story" pill, title + category · place. */
export function StoryCard({
  album,
  className = "",
  natural = false,
  as: Heading = "h3",
  sizes = "(max-width: 960px) 100vw, 50vw",
  priority = false,
}: {
  album: AlbumSummary;
  className?: string;
  /** Use the photo's own proportions (portfolio masonry) instead of the layout class's ratio. */
  natural?: boolean;
  sizes?: string;
  /** Heading level: h2 where the page has no h2 above the cards. */
  as?: "h2" | "h3";
  /** Load the cover straight away (the first card on screen). */
  priority?: boolean;
}) {
  const c = album.cover;
  return (
    <Link href={`/portfolio/${album.slug}`} className={`story rv ${className}`}>
      <div className="pic">
        <ViewTransition name={`cover-${album.slug}`} share="morph" default="none">
        <Photo
          photo={c}
          alt={`${album.title}: ${album.category}${album.location ? ` in ${album.location}` : ""}`}
          sizes={sizes}
          priority={priority}
          style={natural && c ? { aspectRatio: cardRatio(c.width, c.height) } : undefined}
        />
        </ViewTransition>
        <span className="view">
          View story <Arrow />
        </span>
      </div>
      <div className="cap">
        <Heading>{album.title}</Heading>
        <small>
          {album.category}
          {album.location ? ` · ${shortPlace(album.location)}` : ""}
        </small>
      </div>
    </Link>
  );
}
