import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { after } from "next/server";
import { z } from "zod";
import { ai } from "@/lib/ai";
import { requireUser } from "@/lib/auth-server";
import { isRateLimited } from "@/lib/security/rate-limit";
import type { UiMessage } from "@/features/chat/types";

export const runtime = "nodejs";
export const maxDuration = 60;

const userMsgSchema = z.object({
  id: z.string().max(60),
  role: z.literal("user"),
  content: z.string().max(60000),
  attachments: z
    .array(
      z.union([
        z.object({ kind: z.literal("image"), name: z.string().max(200), thumb: z.string().max(200_000) }),
        z.object({ kind: z.literal("file"), name: z.string().max(200), size: z.number(), text: z.string().max(60000) }),
      ])
    )
    .max(6)
    .optional(),
});

const bodySchema = z.object({
  chatId: z.string().regex(/^[a-z0-9]{8,48}$/),
  assistantId: z.string().regex(/^[a-z0-9]{8,48}$/),
  keep: z.number().int().min(0).max(500),
  userMsg: userMsgSchema.optional(),
  projectId: z.string().uuid().nullable().optional(),
  model: z.enum(["auto", "groq", "deepseek", "free", "gemini"]).optional(),
  search: z.boolean().optional(),
  personal: z
    .object({
      nickname: z.string().max(60).optional(),
      occupation: z.string().max(100).optional(),
      about: z.string().max(1000).optional(),
      instructions: z.string().max(1500).optional(),
      tone: z.enum(["default", "friendly", "concise", "professional"]).optional(),
    })
    .optional(),
  project: z.object({ name: z.string().max(100), instructions: z.string().max(3000) }).optional(),
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().min(1).max(60000),
        images: z.array(z.string().startsWith("data:image/").max(2_000_000)).max(4).optional(),
      })
    )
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
  if (p?.instructions) out.push(`Custom instructions from the user:\n${p.instructions}`);
  return out.join("\n");
}

// cookies-ka waa la koobiyaa si shaqada gadaasha u socon karto (after)
async function jobClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  const snapshot = (await cookies()).getAll();
  return createServerClient(url, key, { cookies: { getAll: () => snapshot, setAll: () => {} } });
}

export async function POST(req: Request) {
  const auth = await requireUser();
  if (!auth.ok) return Response.json({ error: auth.error }, { status: auth.status });
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (isRateLimited(auth.user?.id ?? ip)) {
    return Response.json({ error: "Codsiyo aad u badan. Sug daqiiqad." }, { status: 429 });
  }

  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Codsi aan sax ahayn" }, { status: 400 });

  const { messages, model, chatId, assistantId, keep, userMsg, projectId } = parsed.data;
  const prefer = model && model !== "auto" ? model : undefined;
  const extra = buildExtra(parsed.data) || undefined;
  const userId = auth.user?.id ?? null;
  const db = userId ? await jobClient() : null;

  // chat-ka hore iyo fariintii hore ee la keydiyay
  let base: UiMessage[] = [];
  let title = "";
  let pid: string | null = projectId ?? null;
  if (db) {
    const { data: row } = await db.from("chats").select("messages,title,project_id").eq("id", chatId).maybeSingle();
    base = ((row?.messages as UiMessage[]) ?? []).slice(0, keep);
    title = (row?.title as string) ?? "";
    pid = projectId ?? ((row?.project_id as string | null) ?? null);
  }

  const reads = (userMsg?.attachments ?? []).filter((a) => a.kind === "file").map((a) => a.name);
  const assistant: UiMessage = { id: assistantId, role: "assistant", content: "", partial: true, jobAt: Date.now(), ...(reads.length ? { reads } : {}) };
  const ui: UiMessage[] = [...base, ...(userMsg ? [userMsg as UiMessage] : []), assistant];

  const persist = async (final = false) => {
    if (!db || !userId) return;
    if (final) {
      assistant.partial = false;
      delete assistant.jobAt;
    } else {
      assistant.jobAt = Date.now();
    }
    await db.from("chats").upsert({ id: chatId, user_id: userId, project_id: pid, title, messages: ui, updated_at: new Date().toISOString() });
  };

  const stopMode = async (): Promise<string | null> => {
    if (!db) return null;
    const { data } = await db.from("stops").select("mode").eq("assistant_id", assistantId).maybeSingle();
    if (!data) return null;
    await db.from("stops").delete().eq("assistant_id", assistantId);
    return data.mode as string;
  };

  const encoder = new TextEncoder();
  let controller!: ReadableStreamDefaultController<Uint8Array>;
  let closed = false;
  const stream = new ReadableStream<Uint8Array>({
    start(c) {
      controller = c;
    },
    cancel() {
      closed = true; // browser-ku wuu xidhmay, laakiin shaqada server-ka way sii socotaa
    },
  });
  const send = (obj: Record<string, string>) => {
    if (closed) return;
    try {
      controller.enqueue(encoder.encode(JSON.stringify(obj) + "\n"));
    } catch {
      closed = true;
    }
  };

  const job = (async () => {
    let stopped: string | null = null;
    const startedAt = Date.now();
    let lastSave = Date.now();
    try {
      await persist();
      for await (const ev of ai.stream(messages, prefer, extra, { search: parsed.data.search !== false })) {
        if (ev.type === "provider") {
          assistant.providers = [...(assistant.providers ?? []), ev.name];
          assistant.thinking = "";
          send({ t: "provider", name: ev.name });
        } else if (ev.type === "thinking") {
          assistant.thinking = (assistant.thinking ?? "") + ev.text;
          send({ t: "thinking", v: ev.text });
        } else if (ev.type === "search") {
          assistant.searches = [...(assistant.searches ?? []), ev.query];
          send({ t: "search", v: ev.query });
        } else if (ev.type === "source") {
          if (!assistant.sources?.some((s) => s.url === ev.url)) assistant.sources = [...(assistant.sources ?? []), { title: ev.title, url: ev.url }];
          send({ t: "source", title: ev.title, url: ev.url });
        } else {
          if (!assistant.content) assistant.thinkMs = Date.now() - startedAt;
          assistant.content += ev.text;
          send({ t: "text", v: ev.text });
        }
        if (Date.now() - lastSave > 1200) {
          lastSave = Date.now();
          stopped = await stopMode();
          if (stopped) break;
          await persist();
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error("CHAT_ERROR", msg.slice(0, 300));
      const detail = process.env.NODE_ENV === "development" ? ` ${msg.slice(0, 160)}` : "";
      if (!assistant.content) assistant.content = `[Cilad ayaa dhacday.${detail}]`;
      send({ t: "error", v: `Cilad ayaa dhacday.${detail}` });
    } finally {
      if (stopped !== "supersede") await persist(true).catch(() => {});
      try {
        controller.close();
      } catch {
        /* horey ayuu xidhmay */
      }
    }
  })();
  job.catch(() => {});
  try {
    after(() => job);
  } catch {
    /* after lama heli karo */
  }

  return new Response(stream, {
    headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store" },
  });
}
