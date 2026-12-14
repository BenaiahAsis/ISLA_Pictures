import { getAlbum, getAlbums } from "@/lib/data";
import { OG_SIZE, ogCard } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = "image/jpeg";

export async function generateStaticParams() {
  const albums = await getAlbums();
  return albums.map((a) => ({ slug: a.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await getAlbum(slug);
  if (!data) return ogCard({ title: "ISLA Pictures" });
  const { album } = data;
  return ogCard({
    title: album.title,
    kicker: [album.category, album.location].filter(Boolean).join(" · "),
    photo: (album.cover ?? album.photos[0])?.src,
  });
}
