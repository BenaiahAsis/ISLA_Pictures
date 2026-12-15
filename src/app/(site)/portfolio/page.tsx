import type { Metadata } from "next";
import { PortfolioGrid } from "@/components/portfolio/PortfolioGrid";
import { CtaBanner, Rich } from "@/components/site/Sections";
import { getAlbums } from "@/lib/data";
import { PageFade } from "@/components/site/PageFade";

export const metadata: Metadata = {
  alternates: { canonical: "/portfolio" },
  title: "Portfolio",
  description: "Wedding, prenup and couple stories photographed in Bacolod and across Negros Occidental.",
};

export default async function PortfolioPage() {
  const albums = await getAlbums();
  const ctaPhoto = albums[albums.length - 1]?.cover ?? null;
  return (
    <PageFade>
      <section className="phero">
        <div className="wrap">
          <p className="eyebrow rv">Portfolio</p>
          <h1 className="d1 rv d1x"><Rich text="Every story, *its own light*" /></h1>
          <PortfolioGrid albums={albums} />
        </div>
      </section>
      <CtaBanner eyebrow="Like what you see?" title="Let’s make *yours* next" photo={ctaPhoto} />
    </PageFade>
  );
}
