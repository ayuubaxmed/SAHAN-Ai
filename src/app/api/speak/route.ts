import { z } from "zod";
import { requireUser } from "@/lib/auth-server";
import { isRateLimited } from "@/lib/security/rate-limit";

export const runtime = "nodejs";
export const maxDuration = 30;

const schema = z.object({ text: z.string().min(1).max(220) });

// Qoraal -> cod (Groq Orpheus: Ingiriis iyo Carabi)
export async function POST(req: Request) {
  const auth = await requireUser();
  if (!auth.ok) return Response.json({ error: auth.error }, { status: auth.status });
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (isRateLimited(`tts:${auth.user?.id ?? ip}`)) return Response.json({ error: "Codsiyo aad u badan." }, { status: 429 });

  const key = process.env.GROQ_API_KEY;
  if (!key) return Response.json({ error: "GROQ_API_KEY ma jiro." }, { status: 500 });

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Qoraalku aad buu u dheer yahay." }, { status: 400 });

  const arabic = /[\u0600-\u06FF]/.test(parsed.data.text);
  const res = await fetch("https://api.groq.com/openai/v1/audio/speech", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: arabic
        ? (process.env.GROQ_TTS_ARABIC_MODEL ?? "canopylabs/orpheus-arabic-saudi")
        : (process.env.GROQ_TTS_MODEL ?? "canopylabs/orpheus-v1-english"),
      input: parsed.data.text,
      voice: arabic ? (process.env.GROQ_TTS_ARABIC_VOICE ?? "noura") : (process.env.GROQ_TTS_VOICE ?? "diana"),
      response_format: "wav",
    }),
  });

  if (!res.ok || !res.body) {
    const t = await res.text().catch(() => "");
    const terms = /terms|accept/i.test(t);
    return Response.json(
      { error: terms ? "Aqbal shuruudaha Orpheus ee Groq console (Playground)." : "Codka lama samayn karo." },
      { status: 502 }
    );
  }
  return new Response(res.body, { headers: { "Content-Type": "audio/wav", "Cache-Control": "no-store" } });
}
