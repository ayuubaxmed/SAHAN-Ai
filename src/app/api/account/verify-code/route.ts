import { z } from "zod";
import { isRateLimited } from "@/lib/security/rate-limit";
import { markVerified } from "@/lib/supabase/admin";
import { getServerClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

const schema = z.object({ email: z.string().email(), token: z.string().regex(/^\d{6,8}$/) });

// Koodhka (GitHub): server-ka ayaa hubiya ka dibna calaamadeeya account-ka
export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Koodhku waa khalad." }, { status: 400 });

  const supabase = await getServerClient();
  const { data: cur } = await supabase.auth.getUser();
  if (!cur.user) return Response.json({ error: "Gal marka hore." }, { status: 401 });
  if (isRateLimited(`vc:${cur.user.id}`)) return Response.json({ error: "Isku day badan. Sug daqiiqad." }, { status: 429 });

  const { email, token } = parsed.data;
  if (cur.user.email?.toLowerCase() !== email.toLowerCase()) {
    return Response.json({ error: "Email-ku ma la mid aha account-kaaga." }, { status: 400 });
  }

  const { data, error } = await supabase.auth.verifyOtp({ email, token, type: "email" });
  if (error || !data.user) return Response.json({ error: "Koodhku waa khalad ama wuu dhacay." }, { status: 400 });
  if (data.user.id !== cur.user.id) return Response.json({ error: "Email-ku ma la mid aha account-kaaga." }, { status: 400 });

  try {
    await markVerified(data.user.id);
    await supabase.auth.refreshSession();
  } catch {
    return Response.json({ error: "Xaqiijinta lama kaydin. Hubi SUPABASE_SECRET_KEY." }, { status: 500 });
  }
  return Response.json({ ok: true });
}
