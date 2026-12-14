"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Fade-up on scroll for any element with the `rv` class (prototype behaviour).
 * One observer for the whole site, so server components only need a class name.
 * A MutationObserver picks up content that streams in or appears after filtering.
 */
export function RevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    // Adding `in` before React has hydrated an element makes its className differ
    // from the server HTML (hydration mismatch). So wait until the page has
    // loaded and hydration has had a moment to finish before touching classes.
    let io: IntersectionObserver | undefined;
    let mo: MutationObserver | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const start = () => {
      timer = setTimeout(init, 150);
    };
    const init = () => {
      const obs = new IntersectionObserver(
        (entries) =>
          entries.forEach((e) => {
            if (e.isIntersecting) {
              e.target.classList.add("in");
              obs.unobserve(e.target);
            }
          }),
        { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
      );
      io = obs;
      const scan = (root: ParentNode) =>
        root.querySelectorAll(".rv:not(.in)").forEach((el) => obs.observe(el));
      scan(document);
      mo = new MutationObserver((muts) => {
        for (const m of muts)
          m.addedNodes.forEach((n) => {
            if (n instanceof HTMLElement) {
              if (n.matches(".rv:not(.in)")) obs.observe(n);
              scan(n);
            }
          });
      });
      mo.observe(document.body, { childList: true, subtree: true });
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      window.removeEventListener("load", start);
      clearTimeout(timer);
      io?.disconnect();
      mo?.disconnect();
    };
  }, [pathname]);

  return null;
}
