import type { User } from "@supabase/supabase-js";
import { REQUIRE_VERIFIED } from "@/lib/verify";

export interface AppUser {
  id: string;
  email: string;
  provider: string;
  verified: boolean;
  termsAccepted: boolean;
}

interface AppMeta {
  provider?: string;
  providers?: string[];
  verified?: boolean;
}
interface UserMeta {
  terms_accepted_at?: string;
  username?: string;
  full_name?: string;
  avatar_url?: string;
}

export interface Claims {
  sub: string;
  email?: string;
  app_metadata?: AppMeta;
  user_metadata?: UserMeta;
}

function build(id: string, email: string | undefined, am?: AppMeta, um?: UserMeta): AppUser {
  const providers = [am?.provider, ...(am?.providers ?? [])];
  const oauth = providers.some((p) => p === "google" || p === "github");
  return {
    id,
    email: email ?? "",
    provider: am?.provider ?? "email",
    verified: !REQUIRE_VERIFIED || !oauth || am?.verified === true,
    termsAccepted: !oauth || !!um?.terms_accepted_at,
  };
}

export const fromUser = (u: User) => build(u.id, u.email, u.app_metadata as AppMeta, u.user_metadata as UserMeta);
export const fromClaims = (c: Claims) => build(c.sub, c.email, c.app_metadata, c.user_metadata);
export const needsOnboarding = (u: AppUser) => !u.termsAccepted || !u.verified;
