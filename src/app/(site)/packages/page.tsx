import type { Metadata } from "next";
import Link from "next/link";
import { CtaBanner, PageHero } from "@/components/site/Sections";
import { getAddons, getAlbums, getFaqs, getPackages, getSettings } from "@/lib/data";
import { peso } from "@/lib/format";
import { PageFade } from "@/components/site/PageFade";

export const metadata: Metadata = {
  alternates: { canonical: "/packages" },
  title: "Packages",
  description: "Wedding, prenup and couple photography collections from ISLA Pictures, with add-ons and answers to common questions.",
};

export default async function PackagesPage() {
  const [pkgs, addons, faqs, s, albums] = await Promise.all([getPackages(), getAddons(), getFaqs(), getSettings(), getAlbums()]);
  const ctaPhoto = albums[1]?.cover ?? albums[0]?.cover ?? null;
  return (
    <PageFade>
      <PageHero eyebrow="Packages · 2026–2027" title="Collections for *every kind of celebration*" lead={s.packagesIntro} />

      <section style={{ paddingBottom: "clamp(60px,8vw,110px)" }}>
        <div className="wrap">
          <div className="pkgs">
            {pkgs.map((p, i) => (
              <article key={p.id} className={`pkg rv ${i ? `d${i}x` : ""} ${p.featured ? "feat" : ""}`}>
                {p.featured ? <span className="badge">Most chosen</span> : <span className="eyebrow">{p.forLabel}</span>}
                <h2>{p.name}</h2>
                {p.featured && <p className="muted">{p.forLabel}</p>}
                <p className="price"><small>Starts at</small>{peso(p.price)}</p>
                <ul>{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
                <Link href={`/inquire?pkg=${encodeURIComponent(p.name)}`} className="btn btn-dark">{p.ctaLabel || `Book ${p.name}`}</Link>
              </article>
            ))}
          </div>
          {addons.length > 0 && (
            <div className="addons rv">
              {addons.map((a) => (
                <div key={a.id}><b>{a.title}</b><span>{a.description}</span></div>
              ))}
            </div>
          )}
        </div>
      </section>

      {faqs.length > 0 && (
        <section className="section band">
          <div className="wrap">
            <div className="head rv"><div><p className="eyebrow">Good to know</p><h2 className="d2">Questions <em>couples ask</em></h2></div></div>
            <div className="faq rv">
              {faqs.map((f, i) => (
                <details key={f.id} open={i === 0}>
                  <summary>{f.question}</summary>
                  <p>{f.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}

      <CtaBanner eyebrow="Not sure which fits?" title="We’ll help you *choose*" photo={ctaPhoto} />
    </PageFade>
  );
}
