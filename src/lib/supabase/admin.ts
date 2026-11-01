import { createClient } from "@supabase/supabase-js";

export async function markVerified(userId: string) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!url || !secret) throw new Error("SUPABASE_SECRET_KEY ma jiro");
  const admin = createClient(url, secret, { auth: { persistSession: false } });
  const { error } = await admin.auth.admin.updateUserById(userId, { app_metadata: { verified: true } });
  if (error) throw error;
}
