"use client";

import { useState } from "react";
import Image from "next/image";

type P = { url: string; width: number; height: number; blur: string | null };
type Slide = { photo_id: string; caption: string };

/** Home-page hero photos: pick from photos already uploaded to albums. */
export function HeroSlidesField({
  initial,
  known,
  picker,
}: {
  initial: Slide[];
  known: Record<string, P>;
  picker: (P & { id: string })[];
}) {
  const [slides, setSlides] = useState<Slide[]>(initial);
  const [open, setOpen] = useState(false);
  const urlOf = (id: string) => known[id]?.url ?? picker.find((p) => p.id === id)?.url;
  const move = (i: number, to: number) => {
    if (to < 0 || to >= slides.length) return;
    const next = [...slides];
    next.splice(to, 0, next.splice(i, 1)[0]);
    setSlides(next);
  };
  return (
    <div className="f full">
      <label>Hero photos (they fade one into the next)</label>
      <input type="hidden" name="hero_slides" value={JSON.stringify(slides)} />
      <div className="pairs">
        {slides.map((s, i) => (
          <div className="pair hslide" key={s.photo_id + i}>
            <div className="hthumb">
              {urlOf(s.photo_id) && <Image src={urlOf(s.photo_id)!} alt="" fill sizes="64px" />}
            </div>
            <input
              aria-label="Caption"
              placeholder="Caption, e.g. The Ruins, Talisay"
              value={s.caption}
              onChange={(e) => setSlides((cur) => cur.map((x, j) => (j === i ? { ...x, caption: e.target.value } : x)))}
            />
            <span className="pactions">
              <button type="button" className="sbtn" onClick={() => move(i, i - 1)} disabled={i === 0} aria-label="Move earlier">←</button>
              <button type="button" className="sbtn" onClick={() => move(i, i + 1)} disabled={i === slides.length - 1} aria-label="Move later">→</button>
              <button type="button" className="sbtn danger" onClick={() => setSlides((c) => c.filter((_, j) => j !== i))} aria-label="Remove">×</button>
            </span>
          </div>
        ))}
      </div>
      {slides.length < 8 && (
        <button type="button" className="sbtn" style={{ alignSelf: "flex-start" }} onClick={() => setOpen((o) => !o)}>
          {open ? "Close photo list" : "+ Add a photo"}
        </button>
      )}
      {open && (
        <div className="picker">
          {picker.length === 0 && <p className="note">Upload photos to an album first.</p>}
          {picker.map((p) => (
            <button
              type="button"
              key={p.id}
              className="pick"
              onClick={() => {
                setSlides((c) => [...c, { photo_id: p.id, caption: "" }]);
                setOpen(false);
              }}
              aria-label="Use this photo"
            >
              <Image src={p.url} alt="" fill sizes="110px" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
