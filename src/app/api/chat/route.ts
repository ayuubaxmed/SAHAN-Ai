import { z } from "zod";
import { ai } from "@/lib/ai";
import { requireUser } from "@/lib/auth-server";
import { isRateLimited } from "@/lib/security/rate-limit";

export const runtime = "nodejs";
export const maxDuration = 60;

const bodySchema = z.object({
  model: z.enum(["auto", "groq", "deepseek", "free", "gemini"]).optional(),
  search: z.boolean().optional(),
  personal: z
    .object({
      nickname: z.string().max(60).optional(),
      occupation: z.string().max(100).optional(),
      about: z.string().max(1000).optional(),
      instructions: z.string().max(1500).optional(),
      tone: z.enum(["default", "friendly", "concise", "professional"]).optional(),
      language: z.enum(["auto", "so", "en"]).optional(),
    })
    .optional(),
  project: z.object({ name: z.string().max(100), instructions: z.string().max(3000) }).optional(),
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(60000), images: z.array(z.string().startsWith("data:image/").max(2_000_000)).max(4).optional() }))
    .min(1)
    .max(50),
});

type Body = z.infer<typeof bodySchema>;

const TONES: Record<string, string> = {
  friendly: "Use a warm, friendly tone.",
  concise: "Be concise and direct. Avoid unnecessary detail.",
  professional: "Use a professional, formal tone.",
};

function buildExtra({ personal: p, project }: Pick<Body, "personal" | "project">) {
  const out: string[] = [];
  if (project?.name) out.push(`You are working inside the project "${project.name}". Project instructions:\n${project.instructions}`);
  if (p?.nickname) out.push(`The user's nickname is ${p.nickname}.`);
  if (p?.occupation) out.push(`The user's occupation: ${p.occupation}.`);
  if (p?.about) out.push(`About the user: ${p.about}`);
  if (p?.tone && TONES[p.tone]) out.push(TONES[p.tone]);
  if (p?.language === "so") out.push("Always reply in Somali.");
  if (p?.language === "en") out.push("Always reply in English.");
  if (p?.instructions) out.push(`Custom instructions from the user:\n${p.instructions}`);
  return out.join("\n");
}

export async function POST(req: Request) {
  const auth = await requireUser();
  if (!auth.ok) return Response.json({ error: auth.error }, { status: auth.status });
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (isRateLimited(auth.user?.id ?? ip)) {
    return Response.json({ error: "Codsiyo aad u badan. Sug daqiiqad." }, { status: 429 });
  }

  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "Codsi aan sax ahayn" }, { status: 400 });
  }

  const { messages, model } = parsed.data;
  const prefer = model && model !== "auto" ? model : undefined;
  const extra = buildExtra(parsed.data) || undefined;
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      let closed = false;
      const send = (obj: Record<string, string>) => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(JSON.stringify(obj) + "\n"));
        } catch {
          closed = true;
        }
      };

      try {
        for await (const ev of ai.stream(messages, prefer, extra, { search: parsed.data.search !== false })) {
          if (closed) break;
          if (ev.type === "provider") send({ t: "provider", name: ev.name });
          else if (ev.type === "thinking") send({ t: "thinking", v: ev.text });
          else if (ev.type === "search") send({ t: "search", v: ev.query });
          else if (ev.type === "source") send({ t: "source", title: ev.title, url: ev.url });
          else send({ t: "text", v: ev.text });
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        console.error("CHAT_ERROR", msg.slice(0, 300));
        const detail = process.env.NODE_ENV === "development" ? ` ${msg.slice(0, 160)}` : "";
        send({ t: "error", v: `Cilad ayaa dhacday.${detail}` });
      } finally {
        try {
          controller.close();
        } catch {
          /* horey ayuu xidhmay */
        }
      }
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store" },
  });
}
