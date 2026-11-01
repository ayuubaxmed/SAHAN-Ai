import { NextResponse } from "next/server";
import { getServerClient } from "@/lib/supabase/server";

function baseUrl(req: Request) {
  const url = new URL(req.url);
  const host = req.headers.get("x-forwarded-host") ?? url.host;
  const proto = req.headers.get("x-forwarded-proto") ?? url.protocol.replace(":", "");
  return `${proto}://${host}`;
}

export async function GET(req: Request) {
  const base = baseUrl(req);
  const code = new URL(req.url).searchParams.get("code");

  if (code) {
    const supabase = await getServerClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${base}/`);
  }
  // email-ka waa la xaqiijiyay laakiin browser kale ayaa laga furay: ku soo jiheey gelitaanka
  return NextResponse.redirect(`${base}/login?msg=verified`);
}
