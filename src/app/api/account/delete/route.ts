import { createClient } from "@supabase/supabase-js";
import { getServerClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function POST() {
  const secret = process.env.SUPABASE_SECRET_KEY;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!secret || !url) return Response.json({ error: "SUPABASE_SECRET_KEY ma jiro" }, { status: 500 });

  const supabase = await getServerClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return Response.json({ error: "Gal marka hore" }, { status: 401 });

  const admin = createClient(url, secret, { auth: { persistSession: false } });
  const { error } = await admin.auth.admin.deleteUser(data.user.id);
  if (error) return Response.json({ error: error.message }, { status: 500 });

  await supabase.auth.signOut();
  return Response.json({ ok: true });
}
