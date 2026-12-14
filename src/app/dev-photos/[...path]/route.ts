import fs from "node:fs";
import path from "node:path";
import { hasSupabase } from "@/lib/supabase/env";
import { SEED_PHOTO_DIR } from "@/lib/data/fallback";

/** Dev-only: serves ./seed-photos while Supabase is not connected. 404 everywhere else. */
export async function GET(_req: Request, ctx: RouteContext<"/dev-photos/[...path]">) {
  if (hasSupabase || process.env.NODE_ENV === "production") return new Response("Not found", { status: 404 });
  const { path: parts } = await ctx.params;
  const file = path.resolve(SEED_PHOTO_DIR, ...parts);
  if (!file.startsWith(SEED_PHOTO_DIR + path.sep) || !fs.existsSync(file)) return new Response("Not found", { status: 404 });
  return new Response(fs.readFileSync(file), {
    headers: { "Content-Type": "image/jpeg", "Cache-Control": "no-store" },
  });
}
