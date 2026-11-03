import { z } from "zod";
import { requireUser } from "@/lib/auth-server";
import { isRateLimited } from "@/lib/security/rate-limit";

export const runtime = "nodejs";

const schema = z.object({
  items: z
    .array(z.object({ kind: z.enum(["image", "file"]), name: z.string().max(200), size: z.number().int().min(1).max(30_000_000) }))
    .min(1)
    .max(6),
});

// Server-ku wuxuu hubiyaa account-ka iyo cabbirka ka hor inta aan la diri
export async function POST(req: Request) {
  const auth = await requireUser();
  if (!auth.ok) return Response.json({ ok: false, error: auth.error }, { status: auth.status });
  if (isRateLimited(`att:${auth.user?.id ?? "local"}`)) return Response.json({ ok: false, error: "Codsiyo aad u badan." }, { status: 429 });

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ ok: false, error: "Codsi aan sax ahayn" }, { status: 400 });

  for (const it of parsed.data.items) {
    if (it.kind === "file" && it.size > 400_000) return Response.json({ ok: false, error: "File-ku aad buu u weyn yahay." }, { status: 413 });
    if (it.kind === "image" && it.size > 1_900_000) return Response.json({ ok: false, error: "Sawirku aad buu u weyn yahay." }, { status: 413 });
  }
  if (parsed.data.items.filter((i) => i.kind === "image").length > 4) return Response.json({ ok: false, error: "Ugu badnaan 4 sawir." }, { status: 400 });
  return Response.json({ ok: true });
}
