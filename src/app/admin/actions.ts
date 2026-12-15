"use server";

import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { requireAdmin } from "@/lib/admin/auth";
import { CATEGORIES, type Category } from "@/lib/data/types";
import { serverClient } from "@/lib/supabase/server";

export type FormState = { error?: string; ok?: boolean } | undefined;

/** Public pages are cached under this tag; expiring it makes edits show up immediately. */
const publish = () => updateTag("content");

const text = (fd: FormData, key: string) => String(fd.get(key) ?? "").trim();

// ------------------------------------------------------------------ sign in / out
export async function signIn(_: FormState, fd: FormData): Promise<FormState> {
  const email = text(fd, "email");
  const password = String(fd.get("password") ?? "");
  if (!email || !password) return { error: "Enter your email and password." };

  const supabase = await serverClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: "That email or password isn't right." };

  // A valid account is not enough: it must be the owner.
  const { data: user } = await supabase.auth.getUser();
  const { data: row } = await supabase.from("admins").select("user_id").eq("user_id", user.user?.id ?? "").maybeSingle();
  if (!row) {
    await supabase.auth.signOut();
    return { error: "This account doesn't have studio access." };
  }
  redirect("/admin");
}

export async function signOut() {
  const supabase = await serverClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

// ------------------------------------------------------------------ albums
function slugify(s: string) {
  return (
    s
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/&/g, " and ")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "album"
  );
}

// Same rule as the albums.video_url check in the database.
const FACEBOOK_VIDEO = /^https:\/\/((www|m|web)\.)?facebook\.com\/\S+$|^https:\/\/fb\.watch\/\S+$/;

function readAlbum(fd: FormData) {
  const title = text(fd, "title");
  const category = text(fd, "category") as Category;
  if (!title) return { error: "Give the album a title, like “Camille & Mateo”." } as const;
  if (title.length > 120) return { error: "The title is too long." } as const;
  if (!CATEGORIES.includes(category)) return { error: "Pick a category." } as const;
  const date = text(fd, "event_date");
  if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) return { error: "That date doesn't look right." } as const;
  const video = text(fd, "video_url");
  if (video && !FACEBOOK_VIDEO.test(video))
    return { error: "The video link must be a Facebook link starting with https://www.facebook.com/ (or https://fb.watch/)." } as const;
  return {
    values: {
      title,
      category,
      location: text(fd, "location"),
      event_date: date || null,
      coverage: text(fd, "coverage"),
      guests: text(fd, "guests"),
      story: text(fd, "story"),
      pull_quote: text(fd, "pull_quote"),
      video_url: video,
    },
  } as const;
}

export async function createAlbum(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = readAlbum(fd);
  if ("error" in parsed) return { error: parsed.error };

  const supabase = await serverClient();
  const base = slugify(parsed.values.title);
  let slug = base;
  for (let n = 2; n < 50; n++) {
    const { data } = await supabase.from("albums").select("id").eq("slug", slug).maybeSingle();
    if (!data) break;
    slug = `${base}-${n}`;
  }

  // Newest first: number the album before the current first one.
  const { data: first } = await supabase.from("albums").select("sort_order").order("sort_order", { ascending: true }).limit(1);
  const sort_order = (first?.[0]?.sort_order ?? 1) - 1;

  const { data, error } = await supabase
    .from("albums")
    .insert({ ...parsed.values, slug, sort_order, published: false })
    .select("id")
    .single();
  if (error || !data) return { error: "Couldn't create the album. Please try again." };
  publish();
  redirect(`/admin/albums/${data.id}`);
}

export async function updateAlbum(id: string, _: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = readAlbum(fd);
  if ("error" in parsed) return { error: parsed.error };
  const supabase = await serverClient();
  const { error } = await supabase.from("albums").update(parsed.values).eq("id", id);
  if (error) return { error: "Couldn't save. Please try again." };
  publish();
  return { ok: true };
}

export async function setAlbumFlag(id: string, flag: "published" | "featured", value: boolean) {
  await requireAdmin();
  const supabase = await serverClient();
  const { error } = await supabase.from("albums").update({ [flag]: value }).eq("id", id);
  if (error) return { error: "Couldn't change that. Please try again." };
  publish();
  return {};
}

export async function deleteAlbum(id: string) {
  await requireAdmin();
  const supabase = await serverClient();
  const { data: photos } = await supabase.from("photos").select("storage_path").eq("album_id", id);
  const paths = (photos ?? []).map((p) => p.storage_path);
  if (paths.length) await supabase.storage.from("photos").remove(paths);
  const { error } = await supabase.from("albums").delete().eq("id", id);
  if (error) return { error: "Couldn't delete the album. Please try again." };
  publish();
  redirect("/admin");
}

// ------------------------------------------------------------------ photos
// The browser compresses a photo and uploads it straight to Storage (so big files never
// pass through the server), then calls addPhoto to record it.
export async function addPhoto(
  albumId: string,
  p: { path: string; width: number; height: number; bytes: number; blur: string | null },
) {
  await requireAdmin();
  if (!p.path.startsWith("albums/") || p.width < 1 || p.height < 1) return { error: "Invalid photo." };
  const supabase = await serverClient();

  const { data: last } = await supabase
    .from("photos")
    .select("sort_order")
    .eq("album_id", albumId)
    .order("sort_order", { ascending: false })
    .limit(1);

  const { data, error } = await supabase
    .from("photos")
    .insert({
      album_id: albumId,
      storage_path: p.path,
      width: p.width,
      height: p.height,
      bytes: p.bytes,
      blur_data_url: p.blur && p.blur.length < 4000 ? p.blur : null,
      sort_order: (last?.[0]?.sort_order ?? 0) + 1,
    })
    .select("id")
    .single();
  if (error || !data) return { error: "Couldn't save the photo." };

  // The first photo becomes the cover.
  const { data: album } = await supabase.from("albums").select("cover_photo_id").eq("id", albumId).single();
  if (album && !album.cover_photo_id) await supabase.from("albums").update({ cover_photo_id: data.id }).eq("id", albumId);

  publish();
  return { id: data.id };
}

export async function deletePhoto(id: string) {
  await requireAdmin();
  const supabase = await serverClient();
  const { data: photo } = await supabase.from("photos").select("storage_path, album_id").eq("id", id).single();
  if (!photo) return { error: "That photo is already gone." };
  await supabase.storage.from("photos").remove([photo.storage_path]);
  const { error } = await supabase.from("photos").delete().eq("id", id);
  if (error) return { error: "Couldn't delete the photo." };

  // If it was the cover, fall back to the first remaining photo.
  if (photo.album_id) {
    const { data: album } = await supabase.from("albums").select("cover_photo_id").eq("id", photo.album_id).single();
    if (album && !album.cover_photo_id) {
      const { data: first } = await supabase
        .from("photos")
        .select("id")
        .eq("album_id", photo.album_id)
        .order("sort_order")
        .limit(1);
      if (first?.[0]) await supabase.from("albums").update({ cover_photo_id: first[0].id }).eq("id", photo.album_id);
    }
  }
  publish();
  return {};
}

export async function reorderPhotos(albumId: string, orderedIds: string[]) {
  await requireAdmin();
  const supabase = await serverClient();
  const results = await Promise.all(
    orderedIds.map((id, i) => supabase.from("photos").update({ sort_order: i + 1 }).eq("id", id).eq("album_id", albumId)),
  );
  if (results.some((r) => r.error)) return { error: "Couldn't save the new order." };
  publish();
  return {};
}

export async function setCover(albumId: string, photoId: string) {
  await requireAdmin();
  const supabase = await serverClient();
  const { error } = await supabase.from("albums").update({ cover_photo_id: photoId }).eq("id", albumId);
  if (error) return { error: "Couldn't set the cover." };
  publish();
  return {};
}

export async function setPhotoAlt(photoId: string, alt: string) {
  await requireAdmin();
  const supabase = await serverClient();
  const { error } = await supabase.from("photos").update({ alt: alt.trim().slice(0, 200) }).eq("id", photoId);
  if (error) return { error: "Couldn't save the description." };
  publish();
  return {};
}
