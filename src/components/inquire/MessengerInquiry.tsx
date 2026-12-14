"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Arrow, MessengerIcon } from "@/components/icons";
import { messengerWithText } from "@/lib/site";

function Inner({ messengerUrl }: { messengerUrl: string }) {
  const pkg = useSearchParams().get("pkg")?.slice(0, 40) ?? "";
  return <Card messengerUrl={messengerUrl} pkg={pkg} />;
}

function Card({ messengerUrl, pkg }: { messengerUrl: string; pkg: string }) {
  // Pre-typed message: the couple only fills in the blanks inside Messenger.
  const text = [
    "Hi ISLA Pictures! We’d like to check our date.",
    "",
    "Our names:",
    "Event date:",
    "Venue or city:",
    "We’re celebrating (wedding, prenup, couple session, event):",
    `Package: ${pkg || "Not sure yet"}`,
  ].join("\n");
  const href = messengerWithText(messengerUrl, text);

  return (
    <div className="inq-card">
      <p className="eyebrow">Send us three things</p>
      <ol className="checklist">
        <li><span className="n">i.</span><div><b>Your names</b><small>So we know who we’re talking to.</small></div></li>
        <li><span className="n">ii.</span><div><b>Your date and venue</b><small>Or just the city if you’re still deciding.</small></div></li>
        <li><span className="n">iii.</span><div><b>What you’re celebrating</b><small>Wedding, prenup, couple session or an event.</small></div></li>
      </ol>
      {pkg && (
        <p className="pkg-chosen">
          Package selected: <b>{pkg}</b> <Link href="/packages" className="link" style={{ marginLeft: 8 }}>Change</Link>
        </p>
      )}
      <a className="msgr-big" href={href} target="_blank" rel="noopener">
        <span className="ic"><MessengerIcon size={22} /></span>
        <span><b>Message us on Messenger</b><small>Opens with your message ready to fill in</small></span>
        <Arrow />
      </a>
      <p className="muted" style={{ fontSize: 14, marginTop: 18 }}>
        We take a limited number of weddings each year, and we usually reply within 24 hours.
      </p>
    </div>
  );
}

export function MessengerInquiry({ messengerUrl }: { messengerUrl: string }) {
  return (
    <Suspense fallback={<Card messengerUrl={messengerUrl} pkg="" />}>
      <Inner messengerUrl={messengerUrl} />
    </Suspense>
  );
}
