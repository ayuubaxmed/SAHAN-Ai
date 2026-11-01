"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { getBrowserClient, isSupabaseConfigured } from "@/lib/supabase/client";

export interface Settings {
  tone?: "default" | "friendly" | "concise" | "professional";
  instructions?: string;
  memory?: boolean;
  nickname?: string;
  occupation?: string;
  about?: string;
  language?: "auto" | "so" | "en";
  accent?: string;
}

export interface Profile {
  username: string;
  avatar_url: string | null;
  settings: Settings;
}

export const ACCENTS: Record<string, { label: string; bg: string; fg: string }> = {
  white: { label: "Caddaan", bg: "#ffffff", fg: "#000000" },
  blue: { label: "Buluug", bg: "#3b82f6", fg: "#ffffff" },
  green: { label: "Cagaar", bg: "#22c55e", fg: "#000000" },
  purple: { label: "Banaafsaji", bg: "#8b5cf6", fg: "#ffffff" },
  orange: { label: "Oranji", bg: "#f97316", fg: "#000000" },
};

interface Ctx {
  user: User | null;
  profile: Profile | null;
  ready: boolean;
  configured: boolean;
  updateSettings: (patch: Partial<Settings>) => Promise<void>;
  updateUsername: (name: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthCtx = createContext<Ctx | null>(null);

export function useAuth() {
  const c = useContext(AuthCtx);
  if (!c) throw new Error("AuthProvider maqan");
  return c;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const configured = isSupabaseConfigured();
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [ready, setReady] = useState(!configured);

  useEffect(() => {
    if (!configured) return;
    const supabase = getBrowserClient();
    let alive = true;

    const load = async (u: User | null) => {
      if (!u) {
        if (alive) setProfile(null);
        return;
      }
      const { data } = await supabase.from("profiles").select("username,avatar_url,settings").eq("id", u.id).maybeSingle();
      if (!alive) return;
      setProfile({
        username: data?.username || u.user_metadata?.username || u.user_metadata?.full_name || u.email?.split("@")[0] || "user",
        avatar_url: data?.avatar_url ?? u.user_metadata?.avatar_url ?? null,
        settings: (data?.settings as Settings) ?? {},
      });
    };

    supabase.auth.getUser().then(async ({ data }) => {
      if (!alive) return;
      setUser(data.user);
      await load(data.user);
      if (alive) setReady(true);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      const u = session?.user ?? null;
      setUser(u);
      setTimeout(() => void load(u), 0);
    });

    return () => {
      alive = false;
      sub.subscription.unsubscribe();
    };
  }, [configured]);

  useEffect(() => {
    const a = ACCENTS[profile?.settings.accent ?? "white"] ?? ACCENTS.white;
    const root = document.documentElement.style;
    root.setProperty("--accent", a.bg);
    root.setProperty("--accent-fg", a.fg);
  }, [profile?.settings.accent]);

  const updateSettings = useCallback(
    async (patch: Partial<Settings>) => {
      if (!user) return;
      const settings = { ...(profile?.settings ?? {}), ...patch };
      setProfile((p) => (p ? { ...p, settings } : p));
      await getBrowserClient().from("profiles").upsert({ id: user.id, username: profile?.username, settings });
    },
    [user, profile]
  );

  const updateUsername = useCallback(
    async (name: string) => {
      if (!user) return;
      setProfile((p) => (p ? { ...p, username: name } : p));
      await getBrowserClient().from("profiles").upsert({ id: user.id, username: name, settings: profile?.settings ?? {} });
    },
    [user, profile]
  );

  const signOut = useCallback(async () => {
    await getBrowserClient().auth.signOut();
    setUser(null);
    setProfile(null);
  }, []);

  const value = useMemo(
    () => ({ user, profile, ready, configured, updateSettings, updateUsername, signOut }),
    [user, profile, ready, configured, updateSettings, updateUsername, signOut]
  );

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}
