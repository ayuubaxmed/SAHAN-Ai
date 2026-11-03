import { createClient } from "@supabase/supabase-js";

export function getAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!url || !secret) throw new Error("SUPABASE_SECRET_KEY ma jiro");
  return createClient(url, secret, { auth: { persistSession: false } });
}

export async function markVerified(userId: string) {
  const { error } = await getAdminClient().auth.admin.updateUserById(userId, { app_metadata: { verified: true } });
  if (error) throw error;
}
