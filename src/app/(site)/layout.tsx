import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { MobileBar } from "@/components/site/MobileBar";
import { RevealObserver } from "@/components/site/RevealObserver";
import { getSettings } from "@/lib/data";
import { socialLinks } from "@/lib/site";

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const s = await getSettings();
  const links = socialLinks({
    facebookUrl: s.facebookUrl,
    messengerUsername: s.messengerUsername,
    instagramHandle: s.instagramHandle,
    bookingLine: s.bookingLine,
  });
  return (
    <>
      <a href="#main" className="skip">Skip to content</a>
      <Header links={links} />
      <main id="main">{children}</main>
      <Footer links={links} />
      <MobileBar messenger={links.messenger} />
      <RevealObserver />
    </>
  );
}
