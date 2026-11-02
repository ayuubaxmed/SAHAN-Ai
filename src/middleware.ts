import { createServerClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { fromClaims, needsOnboarding } from "@/lib/app-user";
import { readClaims } from "@/lib/claims";

const OPEN = ["/verify", "/auth", "/terms", "/privacy"];

// Server-ku wuxuu go'aamiyaa meesha qofka la geynayo ka hor inta bogga la muujin (flash la'aan)
export async function middleware(req: NextRequest) {
  let res = NextResponse.next({ request: req });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return res;

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => req.cookies.set(name, value));
        res = NextResponse.next({ request: req });
        list.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
      },
    },
  });

  const claims = await readClaims(supabase as unknown as SupabaseClient);
  const path = req.nextUrl.pathname;

  const go = (to: string) => {
    const dest = req.nextUrl.clone();
    dest.pathname = to;
    dest.search = "";
    const r = NextResponse.redirect(dest);
    res.cookies.getAll().forEach((c) => r.cookies.set(c));
    return r;
  };

  if (!claims) return path === "/verify" ? go("/login") : res;

  const pending = needsOnboarding(fromClaims(claims));
  const open = OPEN.some((p) => path === p || path.startsWith(`${p}/`));
  if (pending && !open) return go("/verify");
  if (!pending && (path === "/verify" || path === "/login" || path === "/signup")) return go("/");
  return res;
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
