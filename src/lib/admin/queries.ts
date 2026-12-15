import { photoUrl } from "@/lib/supabase/env";
import { serverClient } from "@/lib/supabase/server";
import type { Category } from "@/lib/data/types";
import { ROW_TABLES, type RowData, type RowTable } from "./rows";

export type AdminAlbum = {
  id: string;
  slug: string;
  title: string;
  category: Category;
  location: string;
  eventDate: string | null;
  coverage: string;
  guests: string;
  story: string;
  pullQuote: string;
  videoUrl: string;
  coverPhotoId: string | null;
  published: boolean;
  featured: boolean;
  photoCount: number;
  coverUrl: string | null;
  coverBlur: string | null;
  coverW: number;
  coverH: number;
};

export type AdminPhoto = {
  id: string;
  path: string;
  url: string;
  width: number;
  height: number;
  bytes: number;
  blur: string | null;
  alt: string;
};

type Row = {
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
  video_url: string;
  cover_photo_id: string | null;
  published: boolean;
  featured: boolean;
  photos: { count: number }[];
};

const COLS =
  "id, slug, title, category, location, event_date, coverage, guests, story, pull_quote, video_url, cover_photo_id, published, featured, photos:photos!photos_album_id_fkey(count)";

type CoverRow = { id: string; album_id: string; storage_path: string; width: number; height: number; blur_data_url: string | null };

async function withCovers(rows: Row[]): Promise<AdminAlbum[]> {
  const supabase = await serverClient();
  const ids = rows.map((r) => r.id);
  // One cover per album: the chosen one, else the first photo.
  const { data } = ids.length
    ? await supabase
        .from("photos")
        .select("id, album_id, storage_path, width, height, blur_data_url")
        .in("album_id", ids)
        .order("sort_order")
    : { data: [] as CoverRow[] };
  const photos = (data ?? []) as CoverRow[];
  return rows.map((r) => {
    const cover =
      photos.find((p) => p.id === r.cover_photo_id) ?? photos.find((p) => p.album_id === r.id) ?? null;
    return {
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
      videoUrl: r.video_url,
      coverPhotoId: r.cover_photo_id,
      published: r.published,
      featured: r.featured,
      photoCount: r.photos?.[0]?.count ?? 0,
      coverUrl: cover ? photoUrl(cover.storage_path) : null,
      coverBlur: cover?.blur_data_url ?? null,
      coverW: cover?.width ?? 4,
      coverH: cover?.height ?? 3,
    };
  });
}

export async function listAdminAlbums(): Promise<AdminAlbum[]> {
  const supabase = await serverClient();
  const { data, error } = await supabase
    .from("albums")
    .select(COLS)
    // Same order as the public portfolio.
    .order("sort_order", { ascending: true })
    .order("event_date", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false });
  if (error) throw new Error(`Couldn't load albums: ${error.message}`);
  return withCovers((data ?? []) as unknown as Row[]);
}

export async function getAdminAlbum(id: string): Promise<{ album: AdminAlbum; photos: AdminPhoto[] } | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const supabase = await serverClient();
  const { data, error } = await supabase.from("albums").select(COLS).eq("id", id).maybeSingle();
  if (error || !data) return null;
  const [album] = await withCovers([data as unknown as Row]);
  const { data: photos } = await supabase
    .from("photos")
    .select("id, storage_path, width, height, bytes, blur_data_url, alt")
    .eq("album_id", id)
    .order("sort_order");
  return {
    album,
    photos: (photos ?? []).map((p) => ({
      id: p.id,
      path: p.storage_path,
      url: photoUrl(p.storage_path),
      width: p.width,
      height: p.height,
      bytes: p.bytes,
      blur: p.blur_data_url,
      alt: p.alt,
    })),
  };
}

// ------------------------------------------------------------------ Phase 4: text, lists, storage

export type AdminSettings = Record<string, string> & {
  stats: { value: string; label: string }[];
  steps: { title: string; text: string }[];
  about_values: { title: string; text: string }[];
  hero_slides: { photo_id: string; caption: string }[];
  portrait_photo_id: string | null;
};

export async function getAdminSettings() {
  const supabase = await serverClient();
  const { data, error } = await supabase.from("site_settings").select("*").eq("id", 1).single();
  if (error) throw new Error(`Couldn't load page text: ${error.message}`);
  const s = data as unknown as AdminSettings;
  const ids = [...(s.hero_slides ?? []).map((x) => x.photo_id), s.portrait_photo_id].filter(Boolean) as string[];
  const { data: ph } = ids.length
    ? await supabase.from("photos").select("id, storage_path, width, height, blur_data_url").in("id", ids)
    : { data: [] };
  const photos: Record<string, { url: string; width: number; height: number; blur: string | null }> = {};
  (ph ?? []).forEach((p) => (photos[p.id] = { url: photoUrl(p.storage_path), width: p.width, height: p.height, blur: p.blur_data_url }));
  return { settings: s, photos };
}

/** Every album photo, newest first, for the hero-photo picker. */
export async function listPickerPhotos() {
  const supabase = await serverClient();
  const { data } = await supabase
    .from("photos")
    .select("id, storage_path, width, height, blur_data_url")
    .not("album_id", "is", null)
    .order("created_at", { ascending: false })
    .limit(300);
  return (data ?? []).map((p) => ({ id: p.id, url: photoUrl(p.storage_path), width: p.width, height: p.height, blur: p.blur_data_url }));
}

export async function getRows(table: RowTable): Promise<RowData[]> {
  const supabase = await serverClient();
  const { data, error } = await supabase.from(table).select("*").order("sort_order");
  if (error) throw new Error(`Couldn't load ${table}: ${error.message}`);
  const cfg = ROW_TABLES[table];
  return (data ?? []).map((r) => {
    const row: RowData = { id: r.id };
    for (const f of cfg.fields) row[f.key] = (r as Record<string, never>)[f.key] ?? (f.type === "bool" ? false : f.type === "lines" ? [] : "");
    return row;
  });
}

export const STORAGE_LIMIT_BYTES = 1024 * 1024 * 1024; // Supabase free plan: 1 GB

export async function getStorageUsage() {
  const supabase = await serverClient();
  const { data, error } = await supabase.rpc("storage_used_bytes");
  const { data: avg } = await supabase.from("photos").select("bytes").gt("bytes", 0).limit(200);
  if (error || data == null) return null;
  const sizes = (avg ?? []).map((p) => p.bytes as number);
  const avgBytes = sizes.length ? sizes.reduce((a, b) => a + b, 0) / sizes.length : 400 * 1024;
  return { used: Number(data), limit: STORAGE_LIMIT_BYTES, avgPhoto: avgBytes };
}
