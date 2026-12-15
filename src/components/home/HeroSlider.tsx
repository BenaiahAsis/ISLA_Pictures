"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Photo, type PhotoData } from "@/components/Photo";

type Slide = { photo: PhotoData; caption: string };

/** Home hero: slow crossfade + zoom between photos (plain fade with reduced motion), progress dots, caption. Copy is passed as children. */
export function HeroSlider({ slides, children }: { slides: Slide[]; children: ReactNode }) {
  const [i, setI] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const count = slides.length;

  const start = () => {
    if (timer.current) clearInterval(timer.current);
    // Rotates even with reduced motion on; the CSS then uses a plain fade without the zoom.
    if (count < 2) return;
    timer.current = setInterval(() => setI((n) => (n + 1) % count), 6000);
  };

  useEffect(() => {
    start();
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count]);

  return (
    <section className="hero" aria-label="Featured photographs">
      {slides.map((s, n) => (
        <div key={n} className={`slide ${n === i ? "on" : ""}`}>
          <Photo photo={s.photo} alt="" priority={n === 0} sizes="100vw" />
        </div>
      ))}
      {slides.length === 0 && (
        <div className="slide on">
          <Photo alt="" />
        </div>
      )}
      {children}
      {count > 0 && (
        <div className="meta">
          <span>{slides[i]?.caption}</span>
          {count > 1 && (
            <div className="dots">
              {slides.map((_, n) => (
                <button
                  key={n}
                  aria-label={`Show photo ${n + 1}`}
                  className={n === i ? "on" : ""}
                  onClick={() => {
                    setI(n);
                    start();
                  }}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
