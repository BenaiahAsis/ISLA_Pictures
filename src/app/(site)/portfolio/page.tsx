import type { Metadata } from "next";
import { PageHero } from "@/components/site/Sections";

export const metadata: Metadata = { title: "Portfolio" };

// Phase 1 placeholder; the real page arrives in Phase 2.
export default function Page() {
  return <PageHero eyebrow="Portfolio" title="Coming in *Phase 2*" lead="This page is a placeholder so the menu, header and mobile bar can be tested." />;
}
