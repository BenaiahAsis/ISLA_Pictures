"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "@/components/icons";
import type { Testimonial } from "@/lib/data/types";

export function TestimonialSlider({ items }: { items: Testimonial[] }) {
  const [i, setI] = useState(0);
  const [fade, setFade] = useState(false);
  if (!items.length) return null;
  const t = items[i];

  const go = (n: number) => {
    setFade(true);
    setTimeout(() => {
      setI((n + items.length) % items.length);
      setFade(false);
    }, 250);
  };

  return (
    <>
      <blockquote className="rv d1x" style={{ marginTop: 28, opacity: fade ? 0 : 1 }}>
        “{t.quote}”
      </blockquote>
      <div className="who rv d2x" style={{ opacity: fade ? 0 : 1, transition: "opacity .5s" }}>
        <p className="eyebrow" style={{ color: "var(--ink)" }}>{t.names}</p>
        <p className="muted" style={{ fontSize: 14, marginTop: 4 }}>{t.context}</p>
      </div>
      {items.length > 1 && (
        <div className="qnav">
          <button className="circle" aria-label="Previous review" onClick={() => go(i - 1)}>
            <ChevronLeft />
          </button>
          <button className="circle" aria-label="Next review" onClick={() => go(i + 1)}>
            <ChevronRight />
          </button>
        </div>
      )}
    </>
  );
}
