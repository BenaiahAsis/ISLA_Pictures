"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "@/app/admin/actions";

const ITEMS = [
  { href: "/admin", label: "Albums", short: "Albums", icon: "▣" },
  { href: "/admin/albums/new", label: "New album", short: "New", icon: "＋" },
  { href: "/admin/content", label: "Page text", short: "Text", icon: "✎" },
  { href: "/admin/offers", label: "Packages", short: "Prices", icon: "◇" },
  { href: "/admin/testimonials", label: "Kind words", short: "Reviews", icon: "❝" },
];

/** Page inbox for Messenger inquiries (they arrive in Facebook, not in this studio). */
const INBOX = "https://business.facebook.com/latest/inbox/all";

export function AdminNav({ email }: { email: string }) {
  const path = usePathname();
  const on = (href: string) => (href === "/admin" ? path === "/admin" || /^\/admin\/albums\/(?!new)/.test(path) : path === href);
  return (
    <>
      <aside>
        <Link href="/" className="logo serif" style={{ color: "#fff" }}>
          ISLA<i>STUDIO</i>
        </Link>
        {ITEMS.map((i) => (
          <Link key={i.href} href={i.href} className={on(i.href) ? "on" : ""}>
            {i.icon} {i.label}
          </Link>
        ))}
        <a className="sp" href={INBOX} target="_blank" rel="noreferrer">
          ✉ Messages ↗
        </a>
        <Link href="/" target="_blank">
          ↗ View website
        </Link>
        <form action={signOut}>
          <button className="signout" type="submit" title={email}>
            Sign out
          </button>
        </form>
      </aside>
      <nav className="admtabs" aria-label="Studio">
        {ITEMS.map((i) => (
          <Link key={i.href} href={i.href} className={on(i.href) ? "on" : ""}>
            {i.icon}
            <span>{i.short}</span>
          </Link>
        ))}
        <a href={INBOX} target="_blank" rel="noreferrer">
          ✉<span>Inbox</span>
        </a>
        <form action={signOut}>
          <button type="submit">
            ⎋<span>Sign out</span>
          </button>
        </form>
      </nav>
    </>
  );
}
