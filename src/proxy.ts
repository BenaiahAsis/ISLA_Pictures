import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { SUPABASE_ANON_KEY, SUPABASE_URL, hasSupabase } from "@/lib/supabase/env";

/**
 * Admin gate. Refreshes the Supabase session cookie and sends visitors who are
 * not signed in to the login page. This is only the first door: every admin
 * page and every server action checks "is this the owner?" again (see
 * src/lib/admin/auth.ts), and the database refuses writes from anyone else.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isLogin = pathname === "/admin/login";

  if (!hasSupabase) {
    // Nothing to sign in to yet: only the login page (which explains it) is reachable.
    return isLogin ? NextResponse.next() : NextResponse.redirect(new URL("/admin/login", request.url));
  }

  let response = NextResponse.next({ request });
  const supabase = createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const { data } = await supabase.auth.getClaims();
  const signedIn = Boolean(data?.claims);

  if (!signedIn && !isLogin) return NextResponse.redirect(new URL("/admin/login", request.url));
  // A signed-in visitor on the login page is NOT sent on from here. getClaims only checks the
  // cookie's signature, so a session that was ended on the server (sign-out cut short, revoked)
  // still looks signed in, while the panel asks Supabase and sends it back here: a redirect loop.
  // The login page makes that call itself with the same check as the panel (getAdmin).
  return response;
}

export const config = { matcher: ["/admin", "/admin/:path*"] };
