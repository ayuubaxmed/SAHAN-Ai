"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { getBrowserClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { isVerified, REQUIRE_VERIFIED } from "@/lib/verify";

export interface Settings {
  tone?: "default" | "friendly" | "concise" | "professional";
  instructions?: string;
  memory?: boolean;
  nickname?: string;
  occupation?: string;
  about?: string;
  language?: "auto" | "so" | "en";
  accent?: string;
  theme?: "system" | "dark" | "light";
  font?: "default" | "serif" | "mono";
  haptic?: boolean;
  webSearch?: boolean;
  showThinking?: boolean;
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
  needsVerify: boolean;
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

    supabase.auth.getSession().then(async ({ data }) => {
      if (!alive) return;
      let u = data.session?.user ?? null;
      if (u && REQUIRE_VERIFIED && !isVerified(u)) {
        const fresh = (await supabase.auth.getUser()).data.user;
        if (fresh) u = fresh;
      }
      setUser(u);
      await load(u);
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

  const themePref = profile?.settings.theme ?? "dark";
  const accentKey = profile?.settings.accent ?? "white";
  const font = profile?.settings.font ?? "default";

  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const dark = themePref === "system" ? mq.matches : themePref === "dark";
      const root = document.documentElement;
      root.dataset.theme = dark ? "dark" : "light";
      root.dataset.font = font;
      const a = !dark && accentKey === "white" ? { bg: "#111111", fg: "#ffffff" } : (ACCENTS[accentKey] ?? ACCENTS.white);
      root.style.setProperty("--accent", a.bg);
      root.style.setProperty("--accent-fg", a.fg);
    };
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [themePref, accentKey, font]);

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

  const needsVerify = REQUIRE_VERIFIED && !!user && !isVerified(user);

  const value = useMemo(
    () => ({ user, profile, ready, configured, needsVerify, updateSettings, updateUsername, signOut }),
    [user, profile, ready, configured, needsVerify, updateSettings, updateUsername, signOut]
  );

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}
