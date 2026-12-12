import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { MobileBar } from "@/components/site/MobileBar";
import { RevealObserver } from "@/components/site/RevealObserver";
import { DEFAULT_LINKS } from "@/lib/site";

// Phase 2: links come from site_settings in Supabase (cached), DEFAULT_LINKS until then.
export default function SiteLayout({ children }: LayoutProps<"/">) {
  const links = DEFAULT_LINKS;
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
