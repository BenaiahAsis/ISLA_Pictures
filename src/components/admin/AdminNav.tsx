"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "@/app/admin/actions";

const ITEMS = [
  { href: "/admin", label: "Albums", short: "Albums", icon: "▣" },
  { href: "/admin/albums/new", label: "New album", short: "New", icon: "＋" },
];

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
        <Link className="sp" href="/" target="_blank">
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
        <Link href="/" target="_blank">
          ↗<span>Site</span>
        </Link>
        <form action={signOut}>
          <button type="submit">
            ⎋<span>Sign out</span>
          </button>
        </form>
      </nav>
    </>
  );
}
