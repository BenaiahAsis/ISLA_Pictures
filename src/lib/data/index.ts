import { cacheLife, cacheTag } from "next/cache";
import { hasSupabase } from "@/lib/supabase/env";
import { fallbackBackend } from "./fallback";
import { supabaseBackend } from "./supabase";
import type { Addon, Album, AlbumSummary, Faq, PhotoData, Pkg, Settings, Testimonial } from "./types";

export * from "./types";

/**
 * All public content reads. Every function is cached and tagged "content";
 * admin saves call revalidateTag("content", ...) so changes appear on the site
 * right away (Phase 3). Without Supabase keys the local seed fallback is used.
 */
const backend = hasSupabase ? supabaseBackend : fallbackBackend;

export async function getAlbums(): Promise<AlbumSummary[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("content");
  return backend.albums();
}

export async function getAlbum(slug: string): Promise<{ album: Album; next: AlbumSummary | null } | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("content");
  return backend.album(slug);
}

export async function getSettings(): Promise<Settings> {
  "use cache";
  cacheLife("hours");
  cacheTag("content");
  return backend.settings();
}

export async function getPackages(): Promise<Pkg[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("content");
  return backend.packages();
}

export async function getAddons(): Promise<Addon[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("content");
  return backend.addons();
}

export async function getFaqs(): Promise<Faq[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("content");
  return backend.faqs();
}

export async function getTestimonials(): Promise<Testimonial[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("content");
  return backend.testimonials();
}

export async function getStrip(): Promise<PhotoData[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("content");
  return backend.strip();
}
