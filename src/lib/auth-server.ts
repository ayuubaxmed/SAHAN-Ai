import type { User } from "@supabase/supabase-js";
import { fromUser, needsOnboarding } from "@/lib/app-user";
import { getServerClient } from "@/lib/supabase/server";

type Result = { ok: true; user: User | null } | { ok: false; status: number; error: string };

export async function requireUser(): Promise<Result> {
  const configured = !!(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  if (!configured) {
    return process.env.NODE_ENV === "production"
      ? { ok: false, status: 503, error: "Adeegga weli lama dhisin." }
      : { ok: true, user: null };
  }
  const supabase = await getServerClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { ok: false, status: 401, error: "Gal si aad u isticmaasho Sahan AI." };
  if (needsOnboarding(fromUser(data.user))) return { ok: false, status: 403, error: "Marka hore dhammaystir account-kaaga." };
  return { ok: true, user: data.user };
}
