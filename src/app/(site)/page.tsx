import Link from "next/link";
import { Photo } from "@/components/Photo";
import { CtaBanner, Rich } from "@/components/site/Sections";

/**
 * Phase 1 placeholder home: shows the layout (transparent header over the hero,
 * reveal animations, footer, mobile bar). Phase 2 replaces it with the real,
 * database-driven home page.
 */
export default function Home() {
  return (
    <>
      <section className="hero" aria-label="Featured photographs">
        <div className="slide on"><Photo alt="" priority /></div>
        <div className="copy">
          <div className="wrap">
            <p className="eyebrow">Bacolod · Negros Occidental · Philippines</p>
            <h1 className="d1"><Rich text="Quiet, timeless stories in *soft Negros light*" /></h1>
            <div className="row">
              <Link href="/inquire" className="btn btn-light">Check your date</Link>
              <Link href="/portfolio" className="btn btn-ghost-w">See the stories</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section intro">
        <div className="wrap">
          <p className="eyebrow rv">Wedding &amp; couple photography</p>
          <p className="statement rv d1x"><Rich text="We don’t direct your day. We *notice* it, and keep it for you like an heirloom." /></p>
          <div className="sig rv d2x">
            <div className="stat"><b>7</b><span>Years in Negros</span></div>
            <div className="stat"><b>200+</b><span>Couples</span></div>
            <div className="stat"><b>4–6</b><span>Weeks to gallery</span></div>
          </div>
        </div>
      </section>

      <section className="section dark">
        <div className="wrap">
          <div className="head rv"><div><p className="eyebrow">How it works</p><h2 className="d2"><Rich text="Three easy steps to *your gallery*" /></h2></div></div>
          <div className="steps">
            <div className="step rv"><span className="n">i.</span><h3>Check your date</h3><p className="muted">Send your date and venue on Messenger. We usually reply within a day.</p></div>
            <div className="step rv d1x"><span className="n">ii.</span><h3>Plan together</h3><p className="muted">A relaxed call to plan your timeline, favourite spots and the people who matter most.</p></div>
            <div className="step rv d2x"><span className="n">iii.</span><h3>Relive it</h3><p className="muted">Sneak peeks within 48 hours, then your full private online gallery in 4 to 6 weeks.</p></div>
          </div>
        </div>
      </section>

      <CtaBanner eyebrow="Now booking 2026 & 2027" title="Tell us about *your day*" />
    </>
  );
}
