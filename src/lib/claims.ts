import type { SupabaseClient } from "@supabase/supabase-js";
import type { Claims } from "@/lib/app-user";

// JWT-ga si degdeg ah (gudaha) ayaa loo hubiyaa; haddii aan la heli karin, getUser ayaa la isticmaalaa
export async function readClaims(supabase: SupabaseClient): Promise<Claims | null> {
  try {
    const auth = supabase.auth as unknown as { getClaims?: () => Promise<{ data: { claims?: unknown } | null }> };
    if (typeof auth.getClaims === "function") {
      const { data } = await auth.getClaims();
      return (data?.claims as Claims | undefined) ?? null;
    }
  } catch {
    /* hoos ku dhac */
  }
  const { data } = await supabase.auth.getUser();
  const u = data.user;
  return u ? ({ sub: u.id, email: u.email, app_metadata: u.app_metadata, user_metadata: u.user_metadata } as Claims) : null;
}
