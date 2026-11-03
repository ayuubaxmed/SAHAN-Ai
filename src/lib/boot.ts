import { cache } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { fromClaims, type AppUser } from "@/lib/app-user";
import { readClaims } from "@/lib/claims";
import type { Profile, Settings } from "@/lib/settings";
import { getServerClient } from "@/lib/supabase/server";
import type { ChatBoot, ChatRecord } from "@/features/chat/storage";

const configured = () => !!(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);

// Hal mar codsi kasta: server-ku ayaa go'aamiya ka hor inta aan bogga la muujin
export const getAuthBoot = cache(async (): Promise<{ user: AppUser | null; profile: Profile | null }> => {
  if (!configured()) return { user: null, profile: null };
  try {
    const supabase = (await getServerClient()) as unknown as SupabaseClient;
    const claims = await readClaims(supabase);
    if (!claims) return { user: null, profile: null };
    const user = fromClaims(claims);
    const { data } = await supabase.from("profiles").select("username,avatar_url,settings").eq("id", user.id).maybeSingle();
    const um = claims.user_metadata;
    const profile: Profile = {
      username: data?.username || um?.username || um?.full_name || user.email.split("@")[0] || "user",
      avatar_url: data?.avatar_url ?? um?.avatar_url ?? null,
      settings: (data?.settings as Settings) ?? {},
    };
    return { user, profile };
  } catch {
    return { user: null, profile: null };
  }
});

interface Row {
  id: string;
  title: string | null;
  messages?: unknown;
  updated_at: string;
  project_id: string | null;
}

const toRec = (r: Row, withMessages: boolean): ChatRecord => ({
  id: r.id,
  title: r.title ?? "",
  messages: withMessages ? ((r.messages as ChatRecord["messages"]) ?? []) : [],
  updatedAt: new Date(r.updated_at).getTime(),
  projectId: r.project_id ?? null,
});

export async function getChatBoot(lastId?: string): Promise<ChatBoot | null> {
  const { user } = await getAuthBoot();
  if (!user) return null;
  try {
    const supabase = (await getServerClient()) as unknown as SupabaseClient;
    const safe = lastId && /^[a-z0-9]{8,48}$/.test(lastId) ? lastId : null;
    const [list, act] = await Promise.all([
      supabase.from("chats").select("id,title,updated_at,project_id").order("updated_at", { ascending: false }).limit(200),
      safe
        ? supabase.from("chats").select("id,title,messages,updated_at,project_id").eq("id", safe).maybeSingle()
        : Promise.resolve({ data: null }),
    ]);
    const active = act.data && !(act.data as Row).project_id ? toRec(act.data as Row, true) : null;
    const chats = ((list.data ?? []) as Row[]).map((r) => (active && r.id === active.id ? active : toRec(r, false)));
    return { chats, active, isNew: chats.length === 0 };
  } catch {
    return { chats: [], active: null, isNew: false };
  }
}
