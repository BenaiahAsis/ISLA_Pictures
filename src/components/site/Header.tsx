"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { NAV, type SocialLinks } from "@/lib/site";

/** Pages that open with a full-bleed photo: the header starts transparent over them. */
function hasPhotoHero(pathname: string) {
  return pathname === "/" || /^\/portfolio\/[^/]+$/.test(pathname);
}

/**
 * Fixed header + full-screen mobile menu.
 * - transparent white text over a photo hero, solid paper after 75% of the viewport
 * - hides when scrolling down past 400px, returns when scrolling up
 */
export function Header({ links }: { links: SocialLinks }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [state, setState] = useState({ over: hasPhotoHero(pathname), hide: false });
  const lastY = useRef(0);

  const close = useCallback(() => setOpen(false), []);

  // Mirror the prototype's body.menu-open class (drives burger + menu CSS).
  useEffect(() => {
    document.body.classList.toggle("menu-open", open);
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open]);

  // Close the menu on every navigation (state adjusted during render, not in an effect).
  const [menuPath, setMenuPath] = useState(pathname);
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    const photoHero = hasPhotoHero(pathname);
    const onScroll = () => {
      const y = scrollY;
      const over = photoHero && y < innerHeight * 0.75;
      const hide = y > lastY.current && y > 400 && !document.body.classList.contains("menu-open");
      lastY.current = y;
      setState((s) => (s.over === over && s.hide === hide ? s : { over, hide }));
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, [pathname]);

  const cls = ["hdr", state.over ? "over" : "solid", state.hide ? "hide" : ""].join(" ");

  return (
    <>
      <header className={cls} style={{ viewTransitionName: "site-header" }}>
        <div className="wrap">
          <Link href="/" className="logo" aria-label="ISLAPICTURES home">
            ISLA<i>PICTURES</i>
          </Link>
          <nav className="nav" aria-label="Primary">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} aria-current={pathname.startsWith(n.href) ? "page" : undefined}>
                {n.label}
              </Link>
            ))}
            <Link href="/inquire" className="btn btn-dark">
              Check your date
            </Link>
          </nav>
          <button
            className="burger"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpen((o) => !o)}
          >
            <span />
            <span />
          </button>
        </div>
      </header>

      <div className="menu" id="site-menu" aria-hidden={!open} inert={!open}>
        <Link className="big" href="/" onClick={close}>Home</Link>
        {NAV.map((n) => (
          <Link key={n.href} className="big" href={n.href} onClick={close}>
            {n.label}
          </Link>
        ))}
        <Link className="big" href="/inquire" onClick={close}>
          <em>Check your date</em>
        </Link>
        <div className="foot eyebrow">
          <a href={links.instagram} target="_blank" rel="noopener">Instagram</a>
          <a href={links.facebook} target="_blank" rel="noopener">Facebook</a>
          <a href={links.messenger} target="_blank" rel="noopener">Messenger</a>
        </div>
      </div>
    </>
  );
}
