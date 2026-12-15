import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import {
  SEED_ADDONS,
  SEED_ALBUMS,
  SEED_FAQS,
  SEED_HERO,
  SEED_PACKAGES,
  SEED_SETTINGS,
  SEED_TESTIMONIALS,
} from "@/lib/seed-content";
import type { Addon, Album, AlbumSummary, Backend, Faq, PhotoData, Pkg, Settings, Testimonial } from "./types";

/**
 * Local stand-in for Supabase so the site works (and can be previewed) before the
 * database is connected. Serves SEED content and the photos in ./seed-photos via
 * /dev-photos/... . Only used when NEXT_PUBLIC_SUPABASE_URL is not set.
 */

export const SEED_PHOTO_DIR = path.join(process.cwd(), "seed-photos");

let photoCache: Map<string, PhotoData[]> | null = null;

async function loadPhotos(): Promise<Map<string, PhotoData[]>> {
  if (photoCache) return photoCache;
  const map = new Map<string, PhotoData[]>();
  for (const a of SEED_ALBUMS) {
    const dir = path.join(SEED_PHOTO_DIR, a.folder);
    const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).sort() : [];
    const photos: PhotoData[] = [];
    for (const f of files) {
      const file = path.join(dir, f);
      const meta = await sharp(file).metadata();
      const blur = await sharp(file)
        .resize(16)
        .webp({ quality: 40 })
        .toBuffer()
        .then((b) => `data:image/webp;base64,${b.toString("base64")}`);
      photos.push({
        id: `${a.folder}/${f}`,
        src: `/dev-photos/${a.folder}/${f}`,
        width: meta.width ?? 1600,
        height: meta.height ?? 1067,
        blur,
        alt: "",
      });
    }
    map.set(a.slug, photos);
  }
  photoCache = map;
  return map;
}

async function summaries(): Promise<AlbumSummary[]> {
  const photos = await loadPhotos();
  return SEED_ALBUMS.map((a) => {
    const list = photos.get(a.slug) ?? [];
    return {
      id: a.slug,
      slug: a.slug,
      title: a.title,
      category: a.category,
      location: a.location,
      eventDate: a.eventDate,
      coverage: a.coverage,
      guests: a.guests,
      story: a.story,
      pullQuote: a.pullQuote,
      videoUrl: "",
      featured: a.featured,
      cover: list[0] ?? null,
      photoCount: list.length,
    };
  });
}

const albums = summaries;

async function album(slug: string): Promise<{ album: Album; next: AlbumSummary | null } | null> {
  const all = await summaries();
  const idx = all.findIndex((a) => a.slug === slug);
  if (idx < 0) return null;
  const photos = (await loadPhotos()).get(slug) ?? [];
  return { album: { ...all[idx], photos }, next: all.length > 1 ? all[(idx + 1) % all.length] : null };
}

async function settings(): Promise<Settings> {
  const photos = await loadPhotos();
  const s = SEED_SETTINGS;
  return {
    heroEyebrow: s.heroEyebrow,
    heroTitle: s.heroTitle,
    heroSlides: SEED_HERO.map((h) => ({ photo: photos.get(h.album)![h.photo - 1], caption: h.caption })).filter(
      (h) => h.photo,
    ),
    introEyebrow: s.introEyebrow,
    introStatement: s.introStatement,
    stats: s.stats,
    steps: s.steps,
    aboutTeaserTitle: s.aboutTeaserTitle,
    aboutTeaserText: s.aboutTeaserText,
    aboutTitle: s.aboutTitle,
    aboutLead: s.aboutLead,
    aboutBody: s.aboutBody,
    aboutValues: s.aboutValues,
    portrait: null,
    packagesIntro: s.packagesIntro,
    facebookUrl: s.facebookUrl,
    messengerUsername: s.messengerUsername,
    instagramHandle: s.instagramHandle,
    bookingLine: s.bookingLine,
  };
}

const packages = async (): Promise<Pkg[]> => SEED_PACKAGES.map((p, i) => ({ id: `p${i}`, ...p }));
const addons = async (): Promise<Addon[]> => SEED_ADDONS.map((a, i) => ({ id: `a${i}`, ...a }));
const faqs = async (): Promise<Faq[]> => SEED_FAQS.map((f, i) => ({ id: `f${i}`, ...f }));
const testimonials = async (): Promise<Testimonial[]> => SEED_TESTIMONIALS.map((t, i) => ({ id: `t${i}`, ...t }));

async function strip(): Promise<PhotoData[]> {
  const photos = await loadPhotos();
  // Interleave albums so the strip mixes stories (2nd, 3rd... photo of each).
  const out: PhotoData[] = [];
  for (let n = 1; out.length < 8 && n < 6; n++)
    for (const a of SEED_ALBUMS) {
      const p = photos.get(a.slug)?.[n];
      if (p && out.length < 8) out.push(p);
    }
  return out;
}

export const fallbackBackend: Backend = { albums, album, settings, packages, addons, faqs, testimonials, strip };
