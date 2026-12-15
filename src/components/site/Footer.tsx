import Link from "next/link";
import { cacheLife } from "next/cache";
import { SITE, type SocialLinks } from "@/lib/site";

async function CurrentYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

export function Footer({ links }: { links: SocialLinks }) {
  return (
    <footer className="ftr">
      <div className="wrap">
        <div className="grid">
          <div>
            <Link href="/" className="logo">ISLA<i>PICTURES</i></Link>
            <p className="muted" style={{ marginTop: 16, maxWidth: "32ch" }}>{SITE.footerBlurb}</p>
          </div>
          <div>
            <h3>Explore</h3>
            <ul>
              <li><Link href="/portfolio">Portfolio</Link></li>
              <li><Link href="/about">About</Link></li>
              <li><Link href="/packages">Packages</Link></li>
              <li><Link href="/inquire">Inquire</Link></li>
            </ul>
          </div>
          <div>
            <h3>Follow</h3>
            <ul>
              <li><a href={links.instagram} target="_blank" rel="noopener">Instagram</a></li>
              <li><a href={links.facebook} target="_blank" rel="noopener">Facebook</a></li>
              <li><a href={links.messenger} target="_blank" rel="noopener">Messenger</a></li>
            </ul>
          </div>
          <div>
            <h3>Studio</h3>
            <ul>
              <li>Bacolod City</li>
              <li>Negros Occidental</li>
              <li><Link href="/admin" prefetch={false}>Studio login</Link></li>
            </ul>
          </div>
        </div>
        <div className="bottom">
          <span>© <CurrentYear /> ISLA Pictures</span>
          <span>{links.bookingLine}</span>
        </div>
      </div>
    </footer>
  );
}
