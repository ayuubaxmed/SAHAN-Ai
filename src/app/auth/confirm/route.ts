import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { markVerified } from "@/lib/supabase/admin";
import { getServerClient } from "@/lib/supabase/server";

function baseUrl(req: Request) {
  const url = new URL(req.url);
  const host = req.headers.get("x-forwarded-host") ?? url.host;
  const proto = req.headers.get("x-forwarded-proto") ?? url.protocol.replace(":", "");
  return `${proto}://${host}`;
}

// Link-ga email-ka (Google): token_hash-ka server-ka ayaa hubiya, browser kasta wuu shaqeeyaa
export async function GET(req: Request) {
  const base = baseUrl(req);
  const sp = new URL(req.url).searchParams;
  const tokenHash = sp.get("token_hash");
  const type = sp.get("type") as EmailOtpType | null;

  if (tokenHash && type) {
    const supabase = await getServerClient();
    const { data, error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
    if (!error && data.user) {
      try {
        await markVerified(data.user.id);
        await supabase.auth.refreshSession();
        return NextResponse.redirect(`${base}/`);
      } catch {
        /* hoos ku sii dhac */
      }
    }
  }
  return NextResponse.redirect(`${base}/login?msg=verify_failed`);
}
