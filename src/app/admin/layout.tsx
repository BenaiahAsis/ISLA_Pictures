import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: { absolute: "Studio — ISLA Pictures" },
  robots: { index: false, follow: false },
};

// Everything under /admin depends on the signed-in user, so it renders per request.
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return <Suspense fallback={<div className="adm-loading">Loading studio…</div>}>{children}</Suspense>;
}
