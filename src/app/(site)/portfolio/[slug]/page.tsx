import type { Metadata } from "next";
import Link from "next/link";
import { ViewTransition } from "react";
import { notFound } from "next/navigation";
import { AlbumGallery } from "@/components/album/AlbumGallery";
import { Arrow, ArrowBack } from "@/components/icons";
import { Photo } from "@/components/Photo";
import { CtaBanner } from "@/components/site/Sections";
import { getAlbum, getAlbums } from "@/lib/data";
import { monthYear } from "@/lib/format";
import { PageFade } from "@/components/site/PageFade";

export async function generateStaticParams() {
  const albums = await getAlbums();
  return albums.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/portfolio/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const data = await getAlbum(slug);
  if (!data) return { title: "Story not found" };
  const { album } = data;
  return {
    title: album.title,
    alternates: { canonical: `/portfolio/${album.slug}` },
    description: album.story || `${album.category} photographed by ISLA Pictures${album.location ? ` in ${album.location}` : ""}.`,
  };
}

export default async function AlbumPage({ params }: PageProps<"/portfolio/[slug]">) {
  const { slug } = await params;
  const data = await getAlbum(slug);
  if (!data) notFound();
  const { album, next } = data;
  const when = monthYear(album.eventDate);
  const facts = [
    ["Story", album.category],
    ["Where", album.location],
    ["When", when],
    ["Coverage", [album.coverage, album.guests].filter(Boolean).join(" · ")],
  ].filter(([, v]) => v);
  const [first, ...restName] = album.title.split(" & ");

  return (
    <PageFade>
      <section className="ahero">
        <ViewTransition name={`cover-${album.slug}`} share="morph" default="none">
          <Photo photo={album.cover ?? album.photos[0]} alt={album.title} priority sizes="100vw" />
        </ViewTransition>
        <div className="copy">
          <div className="wrap">
            <Link href="/portfolio" className="back"><ArrowBack />All stories</Link>
            <p className="eyebrow">{[album.category, album.location, when].filter(Boolean).join(" · ")}</p>
            <h1 className="d1">
              {restName.length ? (
                <>
                  {first} <em>&amp;</em> {restName.join(" & ")}
                </>
              ) : (
                album.title
              )}
            </h1>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingBottom: "clamp(40px,5vw,72px)" }}>
        <div className="wrap">
          {album.story && (
            <p className="lead rv" style={{ fontFamily: "var(--serif)", fontSize: "clamp(24px,2.4vw,34px)", lineHeight: 1.35, color: "var(--ink)", maxWidth: "34ch" }}>
              {album.story}
            </p>
          )}
          <dl className="facts rv d1x" style={{ "--n": Math.min(facts.length, 4) } as React.CSSProperties}>
            {facts.map(([k, v]) => (
              <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
            ))}
          </dl>
          {album.videoUrl && (
            <p className="rv d2x" style={{ marginTop: 32 }}>
              <a href={album.videoUrl} className="link" target="_blank" rel="noopener">
                Watch the video on Facebook <Arrow />
              </a>
            </p>
          )}
        </div>
      </section>

      <AlbumGallery photos={album.photos} title={album.title} pullQuote={album.pullQuote} />

      {next && next.slug !== album.slug && (
        <section className="section">
          <div className="wrap">
            <div className="next rv">
              <div>
                <p className="eyebrow">Next story</p>
                <h2 className="d2" style={{ margin: "12px 0 24px" }}>{next.title}</h2>
                <Link href={`/portfolio/${next.slug}`} className="link">View story <Arrow /></Link>
              </div>
              <Link href={`/portfolio/${next.slug}`} aria-label={`Next story: ${next.title}`}>
                <ViewTransition name={`cover-${next.slug}`} share="morph" default="none">
                  <Photo photo={next.cover} alt={next.title} sizes="(max-width: 960px) 100vw, 50vw" />
                </ViewTransition>
              </Link>
            </div>
          </div>
        </section>
      )}

      <CtaBanner eyebrow="Planning something similar?" title="Let’s tell *your story*" photo={album.cover} />
    </PageFade>
  );
}
