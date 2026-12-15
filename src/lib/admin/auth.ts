import { cache } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { serverClient } from "@/lib/supabase/server";

/** The signed-in owner, or null. Checks the admins table, not just "has an account". */
export const getAdmin = cache(async () => {
  await connection(); // depends on who is signed in: always render per request, never prerender
  const supabase = await serverClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return null;
  const { data: row } = await supabase.from("admins").select("user_id").eq("user_id", data.user.id).maybeSingle();
  return row ? { id: data.user.id, email: data.user.email ?? "" } : null;
});

/** Use at the top of every admin page and server action. */
export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}
