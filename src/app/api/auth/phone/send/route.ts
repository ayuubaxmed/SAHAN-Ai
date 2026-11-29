import { z } from "zod";
import { isRateLimited } from "@/lib/security/rate-limit";
import { signTicket } from "@/lib/otp-ticket";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30; // Farriin push + sugidda ack ayaa qaadan karta ~15s

const schema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: z.string().regex(/^\+[1-9]\d{7,14}$/),
  password: z.string().min(8).max(128),
});

function env() {
  const base = process.env.FARRIIN_API_BASE_URL?.replace(/\/+$/, "");
  const key = process.env.FARRIIN_API_KEY;
  const secret = process.env.FARRIIN_API_SECRET;
  if (!base || !key || !secret) throw new Error("FARRIIN_NOT_CONFIGURED");
  return { base, key, secret };
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (isRateLimited(`f-send:${ip}`)) return Response.json({ error: "Codsiyo badan ayaa la diray. Sug wax yar." }, { status: 429 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Magaca, telefoonka ama password-ku sax ma aha." }, { status: 400 });
  try {
    const { base, key, secret } = env();
    const { phone } = parsed.data;
    const upstream = await fetch(`${base}/api/v1/otp/send`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-API-Key": key, "X-API-Secret": secret },
      body: JSON.stringify({ recipient: phone, purpose: "Sahan-Ai signup" }),
      cache: "no-store",
      signal: AbortSignal.timeout(20_000),
    });
    const payload = await upstream.json().catch(() => null);
    if (!upstream.ok || !payload?.success || !payload?.request_id) {
      const error = payload?.error;
      const message = error === "invalid_credentials" ? "FARIIN API key ama secret waa khalad (hubi Vercel env)." : error === "test_key_own_number_only" ? "FARIIN key-gu waa test: lambarka milkiilaha oo keliya ayuu u diraa. Isticmaal live key." : error === "recipient_unreachable" ? "Lambarkan FARIIN kama heli karo koodh. Hubi inuu FARIIN ku leeyahay oo telefoonku online yahay." : error === "template_not_approved" ? "FARIIN Live OTP template wali lama oggolaan." : error === "rate_limited" || error === "recipient_rate_limited" ? "Koodh badan ayaa la dalbaday. Sug." : "Koodhka FARIIN lama dirin. Isku day mar kale.";
      return Response.json({ error: message }, { status: upstream.status === 429 ? 429 : 400 });
    }
    return Response.json({ requestId: payload.request_id, ticket: signTicket(payload.request_id, phone), expiresIn: payload.expires_in ?? 300 });
  } catch (e) {
    if (e instanceof Error && e.message === "FARRIIN_NOT_CONFIGURED") return Response.json({ error: "FARIIN API server-ka laguma dejin." }, { status: 503 });
    return Response.json({ error: "FARIIN server-ka lama xiriirin karo hadda." }, { status: 502 });
  }
}
