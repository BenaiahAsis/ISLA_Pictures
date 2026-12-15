import type { Metadata } from "next";
import Link from "next/link";
import { Arrow } from "@/components/icons";
import { Photo } from "@/components/Photo";
import { HeroSlider } from "@/components/home/HeroSlider";
import { TestimonialSlider } from "@/components/home/TestimonialSlider";
import { CtaBanner, Rich } from "@/components/site/Sections";
import { StoryCard } from "@/components/site/StoryCard";
import { getAlbums, getSettings, getStrip, getTestimonials } from "@/lib/data";
import { SITE, siteUrl, socialLinks } from "@/lib/site";
import { PageFade } from "@/components/site/PageFade";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const GRID = ["s-a", "s-b d1x", "s-c", "s-d d1x"];

export default async function Home() {
  const [s, albums, strip, testimonials] = await Promise.all([getSettings(), getAlbums(), getStrip(), getTestimonials()]);
  const links = socialLinks({ facebookUrl: s.facebookUrl, messengerUsername: s.messengerUsername, instagramHandle: s.instagramHandle });

  // Four featured stories; if the owner marked fewer, fill up with the newest others.
  const featured = [...albums.filter((a) => a.featured), ...albums.filter((a) => !a.featured)].slice(0, 4);
  const portrait = s.portrait ?? albums[1]?.cover ?? albums[0]?.cover ?? null;
  const ctaPhoto = s.heroSlides[s.heroSlides.length - 1]?.photo ?? albums[0]?.cover ?? null;

  // Helps Google show the studio as a local business (name, area, social profile).
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: SITE.name,
    description: SITE.description,
    url: siteUrl(),
    image: `${siteUrl()}/opengraph-image`,
    areaServed: "Negros Occidental, Philippines",
    address: { "@type": "PostalAddress", addressLocality: "Bacolod City", addressRegion: "Negros Occidental", addressCountry: "PH" },
    sameAs: [links.facebook, links.instagram].filter((u, i, a) => u.startsWith("http") && a.indexOf(u) === i),
  };

  return (
    <PageFade>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <HeroSlider slides={s.heroSlides}>
        <div className="copy">
          <div className="wrap">
            <p className="eyebrow">{s.heroEyebrow}</p>
            <h1 className="d1"><Rich text={s.heroTitle} /></h1>
            <div className="row">
              <Link href="/inquire" className="btn btn-light">Check your date</Link>
              <Link href="/portfolio" className="btn btn-ghost-w">See the stories</Link>
            </div>
          </div>
        </div>
      </HeroSlider>

      <section className="section intro">
        <div className="wrap">
          <p className="eyebrow rv">{s.introEyebrow}</p>
          <p className="statement rv d1x"><Rich text={s.introStatement} /></p>
          <div className="sig rv d2x">
            {s.stats.map((st) => (
              <div className="stat" key={st.label}><b>{st.value}</b><span>{st.label}</span></div>
            ))}
          </div>
        </div>
      </section>

      {featured.length > 0 && (
        <section className="section" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <div className="head rv">
              <div><p className="eyebrow">Selected stories</p><h2 className="d2">Recent <em>love stories</em></h2></div>
              <Link href="/portfolio" className="link">All stories <Arrow /></Link>
            </div>
            <div className="stories">
              {featured.map((a, i) => (
                <StoryCard key={a.id} album={a} className={GRID[i]} sizes={i === 0 ? "(max-width: 960px) 100vw, 58vw" : "(max-width: 960px) 100vw, 40vw"} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="section band">
        <div className="wrap split">
          <div className="rv">
            <Photo photo={portrait} alt="ISLA Pictures photographer" sizes="(max-width: 960px) 100vw, 45vw" />
          </div>
          <div className="stack rv d1x">
            <p className="eyebrow">The photographer</p>
            <h2 className="d2"><Rich text={s.aboutTeaserTitle} /></h2>
            <p className="lead">{s.aboutTeaserText}</p>
            <Link href="/about" className="link">Meet the photographer <Arrow /></Link>
          </div>
        </div>
      </section>

      <section className="section dark">
        <div className="wrap">
          <div className="head rv"><div><p className="eyebrow">How it works</p><h2 className="d2">Three easy steps to <em>your gallery</em></h2></div></div>
          <div className="steps">
            {s.steps.map((st, i) => (
              <div className={`step rv ${i ? `d${i}x` : ""}`} key={st.title}>
                <span className="n">{["i.", "ii.", "iii.", "iv."][i]}</span>
                <h3>{st.title}</h3>
                <p className="muted">{st.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {testimonials.length > 0 && (
        <section className="section">
          <div className="wrap quote">
            <p className="eyebrow rv">Kind words</p>
            <TestimonialSlider items={testimonials} />
          </div>
        </section>
      )}

      {strip.length > 0 && (
        <section style={{ paddingBottom: "clamp(80px,10vw,140px)" }}>
          <div className="wrap head rv">
            <div><p className="eyebrow">On Instagram</p><h2 className="d3">{links.instagramHandle}</h2></div>
            <a href={links.instagram} target="_blank" rel="noopener" className="link">Follow along <Arrow /></a>
          </div>
          <div className="strip">
            {strip.map((p, i) => (
              <Photo key={p.id ?? i} photo={p} alt="" sizes="(max-width: 640px) 60vw, 300px" />
            ))}
          </div>
        </section>
      )}

      <CtaBanner eyebrow={links.bookingLine.replace(/^Booking/i, "Now booking")} title="Tell us about *your day*" photo={ctaPhoto} />
    </PageFade>
  );
}
