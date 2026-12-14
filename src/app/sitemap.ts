import type { MetadataRoute } from "next";
import { getAlbums } from "@/lib/data";
import { siteUrl } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const albums = await getAlbums();
  return [
    { url: `${base}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/portfolio`, changeFrequency: "weekly", priority: 0.9 },
    ...albums.map((a) => ({ url: `${base}/portfolio/${a.slug}`, changeFrequency: "monthly" as const, priority: 0.8 })),
    { url: `${base}/about`, changeFrequency: "yearly", priority: 0.6 },
    { url: `${base}/packages`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/inquire`, changeFrequency: "yearly", priority: 0.7 },
  ];
}
