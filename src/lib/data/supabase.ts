import { publicClient } from "@/lib/supabase/public";
import { photoUrl } from "@/lib/supabase/env";
import type { Addon, Album, AlbumSummary, Backend, Category, Faq, PhotoData, Pkg, Settings, Testimonial } from "./types";

type PhotoRow = {
  id: string;
  album_id: string | null;
  storage_path: string;
  width: number;
  height: number;
  blur_data_url: string | null;
  alt: string;
};
const PHOTO_COLS = "id, album_id, storage_path, width, height, blur_data_url, alt, sort_order";

const toPhoto = (r: PhotoRow): PhotoData => ({
  id: r.id,
  src: photoUrl(r.storage_path),
  width: r.width,
  height: r.height,
  blur: r.blur_data_url,
  alt: r.alt,
});

function fail(what: string, error: { message: string } | null): never {
  throw new Error(`Supabase ${what}: ${error?.message ?? "unknown error"}`);
}

type AlbumRow = {
  id: string;
  slug: string;
  title: string;
  category: Category;
  location: string;
  event_date: string | null;
  coverage: string;
  guests: string;
  story: string;
  pull_quote: string;
  video_url?: string;
  cover_photo_id: string | null;
  featured: boolean;
  photos: { count: number }[];
};

async function albums(): Promise<AlbumSummary[]> {
  const sb = publicClient();
  const { data, error } = await sb
    .from("albums")
    .select("*, photos:photos!photos_album_id_fkey(count)")
    .eq("published", true)
    .order("sort_order", { ascending: true })
    .order("event_date", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false });
  if (error) fail("albums", error);
  const rows = (data ?? []) as unknown as AlbumRow[];

  const coverIds = rows.map((r) => r.cover_photo_id).filter((x): x is string => !!x);
  const covers = new Map<string, PhotoData>();
  if (coverIds.length) {
    const { data: ph, error: e } = await sb.from("photos").select(PHOTO_COLS).in("id", coverIds);
    if (e) fail("covers", e);
    (ph as PhotoRow[]).forEach((p) => covers.set(p.id, toPhoto(p)));
  }
  // Albums without a chosen cover use their first photo.
  const missing = rows.filter((r) => !r.cover_photo_id).map((r) => r.id);
  const firsts = new Map<string, PhotoData>();
  if (missing.length) {
    const { data: ph, error: e } = await sb
      .from("photos")
      .select(PHOTO_COLS)
      .in("album_id", missing)
      .order("sort_order", { ascending: true });
    if (e) fail("first photos", e);
    (ph as PhotoRow[]).forEach((p) => p.album_id && !firsts.has(p.album_id) && firsts.set(p.album_id, toPhoto(p)));
  }

  return rows.map((r) => ({
    id: r.id,
    slug: r.slug,
    title: r.title,
    category: r.category,
    location: r.location,
    eventDate: r.event_date,
    coverage: r.coverage,
    guests: r.guests,
    story: r.story,
    pullQuote: r.pull_quote,
    videoUrl: r.video_url ?? "",
    featured: r.featured,
    cover: (r.cover_photo_id && covers.get(r.cover_photo_id)) || firsts.get(r.id) || null,
    photoCount: r.photos?.[0]?.count ?? 0,
  }));
}

async function album(slug: string): Promise<{ album: Album; next: AlbumSummary | null } | null> {
  const all = await albums();
  const idx = all.findIndex((a) => a.slug === slug);
  if (idx < 0) return null;
  const summary = all[idx];
  const { data, error } = await publicClient()
    .from("photos")
    .select(PHOTO_COLS)
    .eq("album_id", summary.id)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });
  if (error) fail("album photos", error);
  const next = all.length > 1 ? all[(idx + 1) % all.length] : null;
  return { album: { ...summary, photos: (data as PhotoRow[]).map(toPhoto) }, next };
}

async function photosByIds(ids: string[]) {
  const map = new Map<string, PhotoData>();
  if (!ids.length) return map;
  const { data, error } = await publicClient().from("photos").select(PHOTO_COLS).in("id", ids);
  if (error) fail("photos", error);
  (data as PhotoRow[]).forEach((p) => map.set(p.id, toPhoto(p)));
  return map;
}

async function settings(): Promise<Settings> {
  const { data, error } = await publicClient().from("site_settings").select("*").eq("id", 1).single();
  if (error) fail("settings", error);
  const s = data as Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
  const slides = (s.hero_slides ?? []) as { photo_id: string; caption: string }[];
  const ids = [...slides.map((x) => x.photo_id), s.portrait_photo_id].filter(Boolean) as string[];
  const photos = await photosByIds(ids);
  return {
    heroEyebrow: s.hero_eyebrow,
    heroTitle: s.hero_title,
    heroSlides: slides
      .map((x) => ({ photo: photos.get(x.photo_id)!, caption: x.caption }))
      .filter((x) => x.photo),
    introEyebrow: s.intro_eyebrow,
    introStatement: s.intro_statement,
    stats: s.stats ?? [],
    steps: s.steps ?? [],
    aboutTeaserTitle: s.about_teaser_title,
    aboutTeaserText: s.about_teaser_text,
    aboutTitle: s.about_title,
    aboutLead: s.about_lead,
    aboutBody: s.about_body,
    aboutValues: s.about_values ?? [],
    portrait: s.portrait_photo_id ? (photos.get(s.portrait_photo_id) ?? null) : null,
    packagesIntro: s.packages_intro,
    facebookUrl: s.facebook_url,
    messengerUsername: s.messenger_username,
    instagramHandle: s.instagram_handle,
    bookingLine: s.booking_line,
  };
}

async function packages(): Promise<Pkg[]> {
  const { data, error } = await publicClient().from("packages").select("*").order("sort_order");
  if (error) fail("packages", error);
  return (data ?? []).map((r) => ({
    id: r.id,
    name: r.name,
    forLabel: r.for_label,
    price: r.price,
    features: r.features ?? [],
    ctaLabel: r.cta_label,
    featured: r.featured,
  }));
}

async function addons(): Promise<Addon[]> {
  const { data, error } = await publicClient().from("addons").select("*").order("sort_order");
  if (error) fail("addons", error);
  return (data ?? []).map((r) => ({ id: r.id, title: r.title, description: r.description }));
}

async function faqs(): Promise<Faq[]> {
  const { data, error } = await publicClient().from("faqs").select("*").order("sort_order");
  if (error) fail("faqs", error);
  return (data ?? []).map((r) => ({ id: r.id, question: r.question, answer: r.answer }));
}

async function testimonials(): Promise<Testimonial[]> {
  const { data, error } = await publicClient().from("testimonials").select("*").order("sort_order");
  if (error) fail("testimonials", error);
  return (data ?? []).map((r) => ({ id: r.id, quote: r.quote, names: r.names, context: r.context }));
}

async function strip(): Promise<PhotoData[]> {
  const { data, error } = await publicClient()
    .from("photos")
    .select(PHOTO_COLS)
    .not("album_id", "is", null)
    .order("created_at", { ascending: false })
    .limit(8);
  if (error) fail("strip", error);
  return (data as PhotoRow[]).map(toPhoto);
}

export const supabaseBackend: Backend = { albums, album, settings, packages, addons, faqs, testimonials, strip };
