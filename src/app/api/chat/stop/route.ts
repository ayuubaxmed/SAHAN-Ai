import { z } from "zod";
import { requireUser } from "@/lib/auth-server";
import { getServerClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

const schema = z.object({ assistantId: z.string().regex(/^[a-z0-9]{8,48}$/), mode: z.enum(["stop", "supersede"]).default("stop") });

// Joojinta jawaabta socota (server-ku wuu joogsadaa ~1 ilbiriqsi gudahood)
export async function POST(req: Request) {
  const auth = await requireUser();
  if (!auth.ok || !auth.user) return Response.json({ ok: false }, { status: auth.ok ? 401 : auth.status });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ ok: false }, { status: 400 });

  const supabase = await getServerClient();
  await supabase.from("stops").upsert({ assistant_id: parsed.data.assistantId, user_id: auth.user.id, mode: parsed.data.mode });
  return Response.json({ ok: true });
}
