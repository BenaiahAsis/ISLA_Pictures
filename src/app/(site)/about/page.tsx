import type { Metadata } from "next";
import { Photo } from "@/components/Photo";
import { CtaBanner, Rich } from "@/components/site/Sections";
import { getAlbums, getSettings } from "@/lib/data";
import { PageFade } from "@/components/site/PageFade";

export const metadata: Metadata = {
  alternates: { canonical: "/about" },
  title: "About",
  description: "Meet the photographer behind ISLA Pictures: patient, warm and a little old-fashioned.",
};

export default async function AboutPage() {
  const [s, albums] = await Promise.all([getSettings(), getAlbums()]);
  const portrait = s.portrait ?? albums[1]?.cover ?? albums[0]?.cover ?? null;
  const ctaPhoto = albums[albums.length - 1]?.cover ?? null;
  return (
    <PageFade>
      <section className="phero" style={{ paddingBottom: 0 }}>
        <div className="wrap split" style={{ alignItems: "end" }}>
          <div className="rv">
            <Photo photo={portrait} alt="Founder and lead photographer of ISLA Pictures" priority sizes="(max-width: 960px) 100vw, 45vw" />
            <p className="portrait-cap">Founder &amp; lead photographer</p>
          </div>
          <div className="stack rv d1x" style={{ paddingBottom: 40 }}>
            <p className="eyebrow">About</p>
            <h1 className="d1"><Rich text={s.aboutTitle} /></h1>
            <p className="lead">{s.aboutLead}</p>
            <p className="muted">{s.aboutBody}</p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="head rv"><div><p className="eyebrow">How I work</p><h2 className="d2">What to <em>expect</em></h2></div></div>
          <div className="values">
            {s.aboutValues.map((v, i) => (
              <div className={`value rv ${i ? `d${i}x` : ""}`} key={v.title}>
                <span className="n">{["i.", "ii.", "iii.", "iv."][i]}</span>
                <h3>{v.title}</h3>
                <p className="muted">{v.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CtaBanner eyebrow="Let’s meet" title="Coffee in Bacolod *or a quick call?*" photo={ctaPhoto} />
    </PageFade>
  );
}
