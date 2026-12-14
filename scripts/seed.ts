/**
 * Loads the starter content into Supabase: stories, photos (resized to max 2000px,
 * WebP, with a tiny blur preview), packages, add-ons, FAQs, testimonials and the
 * site texts. Photos come from ./seed-photos/<folder>/ (see src/lib/seed-content.ts).
 *
 *   npm run seed              fill an empty database
 *   npm run seed -- --reset   wipe stories/photos/content first, then fill
 *   npm run seed -- --dry-run process the photos only; no database or network
 *
 * Needs NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local.
 * The service-role key bypasses Row Level Security: keep it on this computer only.
 */
import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { createClient } from "@supabase/supabase-js";
import {
  SEED_ADDONS,
  SEED_ALBUMS,
  SEED_FAQS,
  SEED_HERO,
  SEED_PACKAGES,
  SEED_SETTINGS,
  SEED_TESTIMONIALS,
} from "../src/lib/seed-content.ts";

const args = new Set(process.argv.slice(2));
const DRY = args.has("--dry-run");
const RESET = args.has("--reset");
const PHOTO_DIR = path.join(process.cwd(), "seed-photos");

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!DRY && (!url || !key)) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
  process.exit(1);
}
const sb = DRY ? null : createClient(url!, key!, { auth: { persistSession: false } });

function must<T>(res: { data: T | null; error: { message: string } | null }, what: string): T {
  if (res.error) throw new Error(`${what}: ${res.error.message}`);
  return res.data as T;
}

async function processPhoto(file: string) {
  const img = sharp(file).rotate();
  const main = await img
    .clone()
    .resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 80 })
    .toBuffer({ resolveWithObject: true });
  const blur = await img.clone().resize(16).webp({ quality: 40 }).toBuffer();
  return {
    buffer: main.data,
    width: main.info.width,
    height: main.info.height,
    blur: `data:image/webp;base64,${blur.toString("base64")}`,
  };
}

async function reset() {
  if (!sb) return;
  console.log("Resetting existing content…");
  const photos = must(await sb.from("photos").select("storage_path"), "read photos") as { storage_path: string }[];
  for (let i = 0; i < photos.length; i += 100) {
    const paths = photos.slice(i, i + 100).map((p) => p.storage_path);
    must(await sb.storage.from("photos").remove(paths).then((r) => ({ data: r.data, error: r.error })), "remove files");
  }
  await sb.from("site_settings").update({ hero_slides: [], portrait_photo_id: null }).eq("id", 1);
  for (const t of ["albums", "photos", "packages", "addons", "faqs", "testimonials"])
    must(await sb.from(t).delete().not("id", "is", null), `clear ${t}`);
}

async function main() {
  if (sb) {
    const { count } = await sb.from("albums").select("id", { count: "exact", head: true });
    if (count && !RESET) {
      console.error(`The database already has ${count} stories. Run with --reset to replace them.`);
      process.exit(1);
    }
    if (RESET) await reset();
  }

  const ids = new Map<string, string[]>(); // album slug -> photo ids in order
  let totalBytes = 0;
  let totalIn = 0;

  for (const [order, a] of SEED_ALBUMS.entries()) {
    const dir = path.join(PHOTO_DIR, a.folder);
    const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).sort() : [];
    if (!files.length) console.warn(`! no photos in seed-photos/${a.folder}`);

    let albumId: string = randomUUID();
    if (sb) {
      const row = must(
        await sb
          .from("albums")
          .insert({
            slug: a.slug,
            title: a.title,
            category: a.category,
            location: a.location,
            event_date: a.eventDate,
            coverage: a.coverage,
            guests: a.guests,
            story: a.story,
            pull_quote: a.pullQuote,
            published: true,
            featured: a.featured,
            sort_order: order,
          })
          .select("id")
          .single(),
        `album ${a.slug}`,
      ) as { id: string };
      albumId = row.id;
    }

    const photoIds: string[] = [];
    for (const [n, f] of files.entries()) {
      const file = path.join(dir, f);
      const p = await processPhoto(file);
      totalIn += fs.statSync(file).size;
      totalBytes += p.buffer.length;
      const storagePath = `albums/${a.slug}/${randomUUID()}.webp`;
      let photoId: string = randomUUID();
      if (sb) {
        must(
          await sb.storage.from("photos").upload(storagePath, p.buffer, {
            contentType: "image/webp",
            cacheControl: "31536000",
          }).then((r) => ({ data: r.data, error: r.error })),
          `upload ${storagePath}`,
        );
        const row = must(
          await sb
            .from("photos")
            .insert({
              album_id: albumId,
              storage_path: storagePath,
              width: p.width,
              height: p.height,
              bytes: p.buffer.length,
              blur_data_url: p.blur,
              alt: "",
              sort_order: n,
            })
            .select("id")
            .single(),
          `photo ${storagePath}`,
        ) as { id: string };
        photoId = row.id;
      }
      photoIds.push(photoId);
      console.log(`  ${a.slug}/${f}  ${p.width}x${p.height}  ${(p.buffer.length / 1024).toFixed(0)} KB`);
    }
    ids.set(a.slug, photoIds);
    if (sb && photoIds[0]) must(await sb.from("albums").update({ cover_photo_id: photoIds[0] }).eq("id", albumId), "cover");
    console.log(`✓ ${a.title}: ${files.length} photos`);
  }

  console.log(
    `\nPhotos: ${(totalIn / 1048576).toFixed(1)} MB in → ${(totalBytes / 1048576).toFixed(1)} MB stored (${totalIn ? Math.round((totalBytes / totalIn) * 100) : 0}%)`,
  );
  if (!sb) {
    console.log("Dry run: nothing was sent to Supabase.");
    return;
  }

  must(
    await sb.from("packages").insert(
      SEED_PACKAGES.map((p, i) => ({
        name: p.name,
        for_label: p.forLabel,
        price: p.price,
        features: p.features,
        cta_label: p.ctaLabel,
        featured: p.featured,
        sort_order: i,
      })),
    ),
    "packages",
  );
  must(await sb.from("addons").insert(SEED_ADDONS.map((a, i) => ({ ...a, sort_order: i }))), "addons");
  must(
    await sb.from("faqs").insert(SEED_FAQS.map((f, i) => ({ question: f.question, answer: f.answer, sort_order: i }))),
    "faqs",
  );
  must(
    await sb.from("testimonials").insert(
      SEED_TESTIMONIALS.map((t, i) => ({ quote: t.quote, names: t.names, context: t.context, sort_order: i })),
    ),
    "testimonials",
  );

  const s = SEED_SETTINGS;
  must(
    await sb
      .from("site_settings")
      .update({
        hero_eyebrow: s.heroEyebrow,
        hero_title: s.heroTitle,
        hero_slides: SEED_HERO.map((h) => ({ photo_id: ids.get(h.album)?.[h.photo - 1], caption: h.caption })).filter(
          (h) => h.photo_id,
        ),
        intro_eyebrow: s.introEyebrow,
        intro_statement: s.introStatement,
        stats: s.stats,
        steps: s.steps,
        about_teaser_title: s.aboutTeaserTitle,
        about_teaser_text: s.aboutTeaserText,
        about_title: s.aboutTitle,
        about_lead: s.aboutLead,
        about_body: s.aboutBody,
        about_values: s.aboutValues,
        packages_intro: s.packagesIntro,
        facebook_url: s.facebookUrl,
        messenger_username: s.messengerUsername,
        instagram_handle: s.instagramHandle,
        booking_line: s.bookingLine,
      })
      .eq("id", 1),
    "site settings",
  );
  console.log("✓ Packages, add-ons, FAQs, testimonials and site texts");
  console.log("\nDone. Refresh the site to see it.");
}

main().catch((e) => {
  console.error("\nSeed failed:", e.message);
  process.exit(1);
});
