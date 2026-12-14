import { connection, NextResponse } from "next/server";
import { publicClient } from "@/lib/supabase/public";
import { hasSupabase } from "@/lib/supabase/env";

/**
 * Daily keep-alive. Supabase's free plan pauses a project after about a week with no
 * activity; vercel.json calls this once a day so the database always counts as in use.
 * Vercel adds "Authorization: Bearer <CRON_SECRET>" to cron calls, so outsiders can't trigger it.
 */
export async function GET(request: Request) {
  await connection(); // run on every call; never serve a stored copy
  const secret = process.env.CRON_SECRET;
  if (secret && request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  if (!hasSupabase) return NextResponse.json({ ok: true, skipped: "Supabase is not configured" });

  const { data, error } = await publicClient().rpc("ping");
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 502 });
  return NextResponse.json({ ok: true, ping: data });
}
