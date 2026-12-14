"use server";

import { updateTag } from "next/cache";
import { requireAdmin } from "@/lib/admin/auth";
import { ROW_TABLES, cleanRow, type RowData, type RowTable } from "@/lib/admin/rows";
import { serverClient } from "@/lib/supabase/server";
import type { FormState } from "./actions";

const publish = () => updateTag("content");
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// ------------------------------------------------------------------ lists (packages, add-ons, FAQs, testimonials)
/** Saves a whole list at once: edited rows updated, new rows added, removed rows deleted, order = position. */
export async function saveRows(table: RowTable, rows: RowData[]): Promise<{ error?: string }> {
  await requireAdmin();
  const cfg = ROW_TABLES[table];
  if (!cfg) return { error: "Unknown list." };
  if (rows.length > 100) return { error: "That's too many items." };

  const clean: { id?: string; values: Record<string, unknown> }[] = [];
  for (const r of rows) {
    const c = cleanRow(cfg, r);
    if ("error" in c) return { error: c.error };
    clean.push({ id: r.id && UUID.test(r.id) ? r.id : undefined, values: c.values });
  }

  const supabase = await serverClient();
  const { data: existing, error: readErr } = await supabase.from(table).select("id");
  if (readErr) return { error: "Couldn't save. Please try again." };
  const keep = new Set(clean.map((c) => c.id).filter(Boolean));
  const remove = (existing ?? []).map((e) => e.id as string).filter((id) => !keep.has(id));
  if (remove.length) {
    const { error } = await supabase.from(table).delete().in("id", remove);
    if (error) return { error: "Couldn't remove an item. Please try again." };
  }
  for (let i = 0; i < clean.length; i++) {
    const row = { ...clean[i].values, sort_order: i + 1 };
    const { error } = clean[i].id
      ? await supabase.from(table).update(row).eq("id", clean[i].id!)
      : await supabase.from(table).insert(row);
    if (error) return { error: "Couldn't save one of the items. Please try again." };
  }
  publish();
  return {};
}

// ------------------------------------------------------------------ site text and links
type Kind = "text" | "json";
const FIELDS: Record<string, { col: string; kind: Kind; max?: number }> = {
  hero_eyebrow: { col: "hero_eyebrow", kind: "text", max: 80 },
  hero_title: { col: "hero_title", kind: "text", max: 160 },
  intro_eyebrow: { col: "intro_eyebrow", kind: "text", max: 80 },
  intro_statement: { col: "intro_statement", kind: "text", max: 600 },
  about_teaser_title: { col: "about_teaser_title", kind: "text", max: 160 },
  about_teaser_text: { col: "about_teaser_text", kind: "text", max: 1000 },
  about_title: { col: "about_title", kind: "text", max: 160 },
  about_lead: { col: "about_lead", kind: "text", max: 600 },
  about_body: { col: "about_body", kind: "text", max: 5000 },
  packages_intro: { col: "packages_intro", kind: "text", max: 600 },
  booking_line: { col: "booking_line", kind: "text", max: 80 },
  facebook_url: { col: "facebook_url", kind: "text", max: 300 },
  messenger_username: { col: "messenger_username", kind: "text", max: 80 },
  instagram_handle: { col: "instagram_handle", kind: "text", max: 80 },
  stats: { col: "stats", kind: "json" },
  steps: { col: "steps", kind: "json" },
  about_values: { col: "about_values", kind: "json" },
  hero_slides: { col: "hero_slides", kind: "json" },
};

function pairs(v: unknown, a: string, b: string): { error: string } | { value: Record<string, string>[] } {
  if (!Array.isArray(v) || v.length > 12) return { error: "That list isn't valid." };
  const out = v
    .map((x) => ({ [a]: String((x as Record<string, unknown>)?.[a] ?? "").trim(), [b]: String((x as Record<string, unknown>)?.[b] ?? "").trim() }))
    .filter((x) => x[a] || x[b]);
  if (out.some((x) => x[a].length > 80 || x[b].length > 400)) return { error: "One of the entries is too long." };
  return { value: out };
}

/** Saves only the fields that are present in the submitted form, so each card on the page saves on its own. */
export async function saveSettings(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const update: Record<string, unknown> = {};

  for (const [key, spec] of Object.entries(FIELDS)) {
    if (!fd.has(key)) continue;
    const raw = String(fd.get(key) ?? "");
    if (spec.kind === "text") {
      const v = raw.trim();
      if (v.length > (spec.max ?? 500)) return { error: "One of the fields is too long." };
      update[spec.col] = v;
      continue;
    }
    let parsed: unknown;
    try {
      parsed = JSON.parse(raw || "[]");
    } catch {
      return { error: "Couldn't read that list." };
    }
    if (key === "stats") {
      const r = pairs(parsed, "value", "label");
      if ("error" in r) return { error: r.error };
      update[spec.col] = r.value;
    } else if (key === "steps" || key === "about_values") {
      const r = pairs(parsed, "title", "text");
      if ("error" in r) return { error: r.error };
      update[spec.col] = r.value;
    } else if (key === "hero_slides") {
      if (!Array.isArray(parsed) || parsed.length > 8) return { error: "Use up to 8 hero photos." };
      const slides = parsed.map((s) => ({ photo_id: String((s as Record<string, unknown>)?.photo_id ?? ""), caption: String((s as Record<string, unknown>)?.caption ?? "").trim().slice(0, 120) }));
      if (slides.some((s) => !UUID.test(s.photo_id))) return { error: "A hero photo is missing." };
      update[spec.col] = slides;
    }
  }

  if ("facebook_url" in update) {
    const u = String(update.facebook_url);
    if (u && !/^https:\/\/[^\s]+$/.test(u)) return { error: "The Facebook link must start with https://" };
  }
  if ("messenger_username" in update) {
    const m = String(update.messenger_username).replace(/^@/, "");
    if (!/^[A-Za-z0-9._-]*$/.test(m)) return { error: "The Messenger name can only have letters, numbers, dots and dashes." };
    update.messenger_username = m;
  }
  if ("instagram_handle" in update) {
    const m = String(update.instagram_handle).replace(/^@/, "");
    if (!/^[A-Za-z0-9._]*$/.test(m)) return { error: "The Instagram name can only have letters, numbers, dots and underscores." };
    update.instagram_handle = m;
  }

  if (!Object.keys(update).length) return { ok: true };
  const supabase = await serverClient();
  const { error } = await supabase.from("site_settings").update(update).eq("id", 1);
  if (error) return { error: "Couldn't save. Please try again." };
  publish();
  return { ok: true };
}

// ------------------------------------------------------------------ About portrait
// Uploaded straight to Storage by the browser (path "site/…"), then recorded here.
export async function setPortrait(p: { path: string; width: number; height: number; bytes: number; blur: string | null }) {
  await requireAdmin();
  if (!p.path.startsWith("site/") || p.width < 1 || p.height < 1) return { error: "Invalid photo." };
  const supabase = await serverClient();
  const { data: old } = await supabase.from("site_settings").select("portrait_photo_id").eq("id", 1).single();
  const { data, error } = await supabase
    .from("photos")
    .insert({
      album_id: null,
      storage_path: p.path,
      width: p.width,
      height: p.height,
      bytes: p.bytes,
      blur_data_url: p.blur && p.blur.length < 4000 ? p.blur : null,
      alt: "Portrait of the photographer",
    })
    .select("id")
    .single();
  if (error || !data) return { error: "Couldn't save the photo." };
  const { error: e2 } = await supabase.from("site_settings").update({ portrait_photo_id: data.id }).eq("id", 1);
  if (e2) return { error: "Couldn't set the portrait." };

  // Remove the previous portrait so it doesn't use up storage.
  if (old?.portrait_photo_id) {
    const { data: prev } = await supabase.from("photos").select("storage_path, album_id").eq("id", old.portrait_photo_id).single();
    if (prev && prev.album_id === null) {
      await supabase.storage.from("photos").remove([prev.storage_path]);
      await supabase.from("photos").delete().eq("id", old.portrait_photo_id);
    }
  }
  publish();
  return {};
}
