"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "@/components/icons";
import { Photo, type PhotoData } from "@/components/Photo";

const LAYOUT = ["g-full", "g-half", "g-half", "g-wide", "g-tall", "g-full", "g-half", "g-half"] as const;
const SIZES: Record<string, string> = {
  "g-full": "(max-width: 1400px) 100vw, 1320px",
  "g-half": "(max-width: 640px) 50vw, 50vw",
  "g-wide": "(max-width: 640px) 100vw, 66vw",
  "g-tall": "(max-width: 640px) 100vw, 33vw",
};

/** Mixed-layout gallery, pull quote after the 5th photo, and the swipe/keyboard lightbox. */
export function AlbumGallery({ photos, title, pullQuote }: { photos: PhotoData[]; title: string; pullQuote: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const touchX = useRef<number | null>(null);
  const n = photos.length;

  const show = useCallback((k: number) => setOpen(((k % n) + n) % n), [n]);
  const close = useCallback(() => {
    setOpen(null);
    opener.current?.focus();
  }, []);

  useEffect(() => {
    if (open === null) return;
    document.body.style.overflow = "hidden";
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") show(open + 1);
      if (e.key === "ArrowLeft") show(open - 1);
    };
    addEventListener("keydown", onKey);
    return () => {
      removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, close, show]);

  const tile = (p: PhotoData, k: number) => {
    const cls = LAYOUT[k % LAYOUT.length];
    return (
      <button
        key={p.id ?? k}
        className={`${cls} rv`}
        aria-label={`Open photo ${k + 1} of ${n}`}
        onClick={(e) => {
          opener.current = e.currentTarget;
          show(k);
        }}
      >
        <Photo photo={p} alt={p.alt || `${title} photo ${k + 1}`} sizes={SIZES[cls]} priority={k === 0} />
      </button>
    );
  };

  const current = open === null ? null : photos[open];

  return (
    <>
      <section>
        <div className="wrap">
          <div className="gal">{photos.slice(0, 5).map((p, k) => tile(p, k))}</div>
          {pullQuote && photos.length > 5 && <p className="pull rv">{pullQuote}</p>}
          <div className="gal">{photos.slice(5).map((p, k) => tile(p, k + 5))}</div>
        </div>
      </section>

      <div
        className={`lb ${open !== null ? "open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label="Photo viewer"
        aria-hidden={open === null}
        onClick={(e) => {
          const t = e.target as HTMLElement;
          if (e.target === e.currentTarget || t.classList.contains("frame")) close();
        }}
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX.current === null || open === null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          if (Math.abs(dx) > 40) show(open + (dx < 0 ? 1 : -1));
          touchX.current = null;
        }}
      >
        <div className="bar">
          <span>
            {open !== null ? open + 1 : 1} / {n}
          </span>
          <button ref={closeBtn} className="x" aria-label="Close" onClick={close}>
            &times;
          </button>
        </div>
        <button className="side prev" aria-label="Previous photo" onClick={() => open !== null && show(open - 1)}>
          <ChevronLeft />
        </button>
        <div className="frame">
          {current && open !== null && (
            <Photo
              key={open}
              photo={current}
              alt={current.alt || `${title} photo ${open + 1}`}
              sizes="100vw"
              priority
            />
          )}
        </div>
        <button className="side nxt" aria-label="Next photo" onClick={() => open !== null && show(open + 1)}>
          <ChevronRight />
        </button>
      </div>
    </>
  );
}
