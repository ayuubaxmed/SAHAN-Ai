import type { User } from "@supabase/supabase-js";

export const REQUIRE_VERIFIED = process.env.NEXT_PUBLIC_REQUIRE_VERIFIED === "true";

// Google/GitHub: waxay u baahan yihiin xaqiijin dheeraad ah (app_metadata.verified, server ayaa dejiya)
// Email+password: Supabase ayaa xaqiijiya (email_confirmed_at)
export function isVerified(user: User) {
  if (!REQUIRE_VERIFIED) return true;
  const providers = [user.app_metadata?.provider, ...((user.app_metadata?.providers as string[] | undefined) ?? [])];
  const oauth = providers.some((p) => p === "google" || p === "github");
  return oauth ? user.app_metadata?.verified === true : !!user.email_confirmed_at;
}
