import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/LoginForm";
import { getAdmin } from "@/lib/admin/auth";
import { hasSupabase } from "@/lib/supabase/env";

export default async function LoginPage() {
  // Already signed in as the owner (checked with Supabase, same as the panel): go to the studio.
  if (hasSupabase && (await getAdmin())) redirect("/admin");

  return (
    <main className="adm-login">
      <div className="card">
        <Link href="/" className="logo serif">
          ISLA<i>STUDIO</i>
        </Link>
        <h1 className="serif">Welcome back</h1>
        {hasSupabase ? (
          <>
            <p className="sub">Sign in to manage your albums and photos.</p>
            <LoginForm />
          </>
        ) : (
          <p className="note">
            The studio needs its database first. Add the Supabase keys to <code>.env.local</code> (see the README),
            restart the site, then come back here.
          </p>
        )}
        <Link href="/" className="sub back-link">
          ← Back to the website
        </Link>
      </div>
    </main>
  );
}
