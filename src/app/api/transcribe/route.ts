import { requireUser } from "@/lib/auth-server";
import { isRateLimited } from "@/lib/security/rate-limit";

export const runtime = "nodejs";
export const maxDuration = 30;

// Codka -> qoraal (Groq Whisper)
export async function POST(req: Request) {
  const auth = await requireUser();
  if (!auth.ok) return Response.json({ error: auth.error }, { status: auth.status });
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (isRateLimited(`stt:${auth.user?.id ?? ip}`)) return Response.json({ error: "Codsiyo aad u badan." }, { status: 429 });

  const key = process.env.GROQ_API_KEY;
  if (!key) return Response.json({ error: "GROQ_API_KEY ma jiro." }, { status: 500 });

  const form = await req.formData().catch(() => null);
  const file = form?.get("audio");
  if (!(file instanceof File) || file.size === 0 || file.size > 10_000_000) {
    return Response.json({ error: "Codka aad bay u weyn tahay ama waa madhan yahay." }, { status: 400 });
  }
  const lang = String(form?.get("language") ?? "auto");

  const out = new FormData();
  out.append("file", file, file.name || "audio.webm");
  out.append("model", process.env.GROQ_STT_MODEL ?? "whisper-large-v3-turbo");
  out.append("response_format", "json");
  if (lang && lang !== "auto") out.append("language", lang);

  const res = await fetch("https://api.groq.com/openai/v1/audio/transcriptions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}` },
    body: out,
  });
  if (!res.ok) return Response.json({ error: "Codka lama beddeli karo. Isku day mar kale." }, { status: 502 });
  const data = await res.json();
  return Response.json({ text: String(data.text ?? "").trim() });
}
