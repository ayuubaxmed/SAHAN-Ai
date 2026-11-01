import { z } from "zod";
import { ai } from "@/lib/ai";
import { requireUser } from "@/lib/auth-server";
import { isRateLimited } from "@/lib/security/rate-limit";

export const runtime = "nodejs";

const schema = z.object({
  text: z.string().min(1).max(2000),
  answer: z.string().max(600).optional(),
});

export async function POST(req: Request) {
  const auth = await requireUser();
  if (!auth.ok) return Response.json({ title: "" }, { status: auth.status });
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (isRateLimited(`title:${ip}`)) return Response.json({ title: "" });

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ title: "" }, { status: 400 });

  const { text, answer } = parsed.data;
  const prompt = `Qor ciwaan aad u gaaban (3 ilaa 5 erey) oo ku saabsan wada-hadalkan, isla luuqadda user-ku qoray. Ha isticmaalin xigasho, calaamado ama emoji. Ciwaanka kaliya soo celi.\n\nUser: ${text.slice(0, 500)}\nAI: ${answer ?? ""}`;

  let out = "";
  try {
    for await (const ev of ai.stream([{ role: "user", content: prompt }], "groq")) {
      if (ev.type === "text") out += ev.text;
    }
  } catch {
    return Response.json({ title: "" });
  }

  const title = out.replace(/["'*#`\n]/g, " ").replace(/\s+/g, " ").trim().slice(0, 50);
  return Response.json({ title });
}
