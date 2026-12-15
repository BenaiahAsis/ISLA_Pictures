"use client";

import { startTransition, useState, ViewTransition } from "react";
import { StoryCard } from "@/components/site/StoryCard";
import { CATEGORIES, type AlbumSummary } from "@/lib/data/types";

const STAGGER = ["", "d1x", "d2x", "d3x"];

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
          <button key={c} className="chip" aria-pressed={cat === c} onClick={() => startTransition(() => setCat(c))}>
            {c}
            <sup>{count(c)}</sup>
          </button>
        ))}
      </div>
      <div className="masonry-wrap">
        {/* Old cards fade out (grid-out); new ones fade up through .rv with a small stagger. */}
        <ViewTransition key={cat} exit="grid-out" default="none">
          <div className="masonry" id="mas">
            {shown.map((a, n) => (
              <StoryCard
                key={a.id}
                album={a}
                as="h2"
                natural
                className={STAGGER[n] ?? ""}
                priority={n === 0}
                sizes="(max-width: 640px) 100vw, (max-width: 1100px) 50vw, 33vw"
              />
            ))}
          </div>
        </ViewTransition>
      </div>
    </>
  );
}
