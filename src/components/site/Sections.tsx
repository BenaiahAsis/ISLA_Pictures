import Link from "next/link";
import type { ReactNode } from "react";
import { Photo, type PhotoData } from "@/components/Photo";

/** Turns "Quiet stories in *soft light*" into Quiet stories in <em>soft light</em>. */
export function Rich({ text }: { text: string }) {
  const parts = text.split(/\*([^*]+)\*/g);
  return <>{parts.map((p, i) => (i % 2 ? <em key={i}>{p}</em> : p))}</>;
}

/** Inner-page heading block (`.phero`). */
export function PageHero({
  eyebrow,
  title,
  lead,
  children,
}: {
  eyebrow: ReactNode;
  title: string;
  lead?: string;
  children?: ReactNode;
}) {
  return (
    <section className="phero">
      <div className="wrap">
        <p className="eyebrow rv">{eyebrow}</p>
        <h1 className="d1 rv d1x"><Rich text={title} /></h1>
        {lead && <p className="lead rv d2x">{lead}</p>}
        {children}
      </div>
    </section>
  );
}

/** Full-bleed photo call to action that ends every page. */
export function CtaBanner({
  eyebrow,
  title,
  photo,
  href = "/inquire",
  label = "Check your date",
}: {
  eyebrow: string;
  title: string;
  photo?: PhotoData | null;
  href?: string;
  label?: string;
}) {
  return (
    <section className="cta">
      <Photo photo={photo} alt="" />
      <div className="wrap">
        <p className="eyebrow">{eyebrow}</p>
        <h2 className="d2"><Rich text={title} /></h2>
        <Link href={href} className="btn btn-light">{label}</Link>
      </div>
    </section>
  );
}
