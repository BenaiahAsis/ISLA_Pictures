import type { Metadata } from "next";
import { MessengerInquiry } from "@/components/inquire/MessengerInquiry";
import { Rich } from "@/components/site/Sections";
import { getSettings } from "@/lib/data";
import { socialLinks } from "@/lib/site";
import { PageFade } from "@/components/site/PageFade";

export const metadata: Metadata = {
  alternates: { canonical: "/inquire" },
  title: "Check your date",
  description: "Message ISLA Pictures on Messenger to check availability for your wedding, prenup or couple session.",
};

export default async function InquirePage() {
  const s = await getSettings();
  const links = socialLinks({ facebookUrl: s.facebookUrl, messengerUsername: s.messengerUsername });
  return (
    <PageFade>
    <section className="phero" style={{ paddingBottom: "clamp(80px,10vw,140px)" }}>
      <div className="wrap inq">
        <aside className="rv">
          <p className="eyebrow">Inquire</p>
          <h1 className="d1" style={{ fontSize: "clamp(44px,5.5vw,84px)" }}><Rich text="Tell us about *your day*" /></h1>
          <p className="lead" style={{ marginTop: 22 }}>
            Most of our couples message us on Facebook, and it’s the fastest way to check a date and ask anything.
          </p>
        </aside>
        <div className="rv d1x">
          <MessengerInquiry messengerUrl={links.messenger} />
        </div>
      </div>
    </section>
    </PageFade>
  );
}
