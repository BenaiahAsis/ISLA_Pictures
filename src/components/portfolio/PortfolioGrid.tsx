"use client";

import { useState } from "react";
import { StoryCard } from "@/components/site/StoryCard";
import { CATEGORIES, type AlbumSummary } from "@/lib/data/types";

/** Filter chips (with counts) + masonry grid. Only categories that have stories get a chip. */
export function PortfolioGrid({ albums }: { albums: AlbumSummary[] }) {
  const [cat, setCat] = useState<string>("All");
  const cats = ["All", ...CATEGORIES.filter((c) => albums.some((a) => a.category === c))];
  const count = (c: string) => (c === "All" ? albums.length : albums.filter((a) => a.category === c).length);
  const shown = cat === "All" ? albums : albums.filter((a) => a.category === cat);

  return (
    <>
      <div className="filters rv d2x" role="group" aria-label="Filter stories">
        {cats.map((c) => (
          <button key={c} className="chip" aria-pressed={cat === c} onClick={() => setCat(c)}>
            {c}
            <sup>{count(c)}</sup>
          </button>
        ))}
      </div>
      <div className="masonry-wrap">
        <div className="masonry" id="mas" key={cat}>
          {shown.map((a) => (
            <StoryCard key={a.id} album={a} as="h2" natural sizes="(max-width: 640px) 100vw, (max-width: 1100px) 50vw, 33vw" />
          ))}
        </div>
      </div>
    </>
  );
}
