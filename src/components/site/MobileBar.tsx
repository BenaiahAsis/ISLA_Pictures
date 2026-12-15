"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { MessengerIcon } from "@/components/icons";

/** Phone-only sticky bar (CSS shows it under 640px) that slides up after 60% of a screen. */
export function MobileBar({ messenger }: { messenger: string }) {
  const pathname = usePathname();
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(scrollY > innerHeight * 0.6);
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, [pathname]);

  if (pathname.startsWith("/inquire")) return null;

  return (
    <div className={`mbar ${show ? "show" : ""}`} style={{ viewTransitionName: "mobile-bar" }}>
      <a href={messenger} target="_blank" rel="noopener">
        <MessengerIcon />
        Message
      </a>
      <Link href="/inquire" className="p">
        Check your date
      </Link>
    </div>
  );
}
