import { z } from "zod";
import { createClient } from "@supabase/supabase-js";
import { isRateLimited } from "@/lib/security/rate-limit";
import { checkTicket } from "@/lib/otp-ticket";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const schema = z.object({
  requestId: z.string().regex(/^[0-9a-f-]{36}$/i),
  ticket: z.string().min(20).max(100),
  phone: z.string().regex(/^\+[1-9]\d{7,14}$/),
  code: z.string().regex(/^\d{6}$/),
  name: z.string().trim().min(2).max(80),
  password: z.string().min(8).max(128),
});

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (isRateLimited(`f-verify:${ip}`)) return Response.json({ error: "Xaqiijin badan ayaa la isku dayay. Sug." }, { status: 429 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Xogta xaqiijintu sax ma aha." }, { status: 400 });
  const { requestId, ticket, phone, code, name, password } = parsed.data;
  const base = process.env.FARRIIN_API_BASE_URL?.replace(/\/+$/, "");
  const key = process.env.FARRIIN_API_KEY;
  const secret = process.env.FARRIIN_API_SECRET;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const adminKey = process.env.SUPABASE_SECRET_KEY;
  if (!base || !key || !secret || !url || !adminKey) return Response.json({ error: "Server-ka weli si buuxda looma dejin." }, { status: 503 });

  // requestId waa in uu u dirmay lambarkan (ka hortag: lambar qof kale oo aan kaaga ahayn)
  if (!checkTicket(requestId, phone, ticket)) return Response.json({ error: "Xogta xaqiijintu sax ma aha." }, { status: 400 });

  try {
    const check = await fetch(`${base}/api/v1/otp/verify`, {
      method: "POST", headers: { "Content-Type": "application/json", "X-API-Key": key, "X-API-Secret": secret },
      body: JSON.stringify({ request_id: requestId, code }), cache: "no-store", signal: AbortSignal.timeout(20_000),
    });
    const result = await check.json().catch(() => null);
    if (!check.ok || result?.verified !== true) return Response.json({ error: result?.error === "too_many_attempts" ? "Isku dayadii koodhku way bateen." : "Koodhku waa khalad ama wuu dhacay." }, { status: check.status === 429 ? 429 : 400 });

    const admin = createClient(url, adminKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: created, error } = await admin.auth.admin.createUser({ phone, password, phone_confirm: true, user_metadata: { username: name, full_name: name, terms_accepted_at: new Date().toISOString() } });
    if (error || !created.user) {
      if (/already|registered|duplicate/i.test(error?.message ?? "")) return Response.json({ error: "Lambarkan account hore ayuu u leeyahay. Gal halkii aad account cusub samayn lahayd." }, { status: 409 });
      return Response.json({ error: "Account-ka lama samayn. Isku day mar kale." }, { status: 500 });
    }
    return Response.json({ success: true, userId: created.user.id });
  } catch {
    return Response.json({ error: "FARIIN ama Supabase lama xiriirin karo hadda." }, { status: 502 });
  }
}
