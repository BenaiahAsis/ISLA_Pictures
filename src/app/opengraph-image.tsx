import { getAlbums, getSettings } from "@/lib/data";
import { OG_SIZE, ogCard } from "@/lib/og";
import { SITE } from "@/lib/site";

export const alt = `${SITE.name} — ${SITE.tagline}`;
export const size = OG_SIZE;
export const contentType = "image/jpeg";

export default async function Image() {
  const [s, albums] = await Promise.all([getSettings(), getAlbums()]);
  const photo = s.heroSlides[0]?.photo.src ?? albums[0]?.cover?.src ?? null;
  return ogCard({ title: "Wedding & couple photography", kicker: "Bacolod · Negros Occidental", photo });
}
