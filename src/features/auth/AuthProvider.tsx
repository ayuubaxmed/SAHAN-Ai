"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { fromUser, type AppUser } from "@/lib/app-user";
import { ACCENTS, type Profile, type Settings } from "@/lib/settings";
import { getBrowserClient, isSupabaseConfigured } from "@/lib/supabase/client";

export { ACCENTS };
export type { Profile, Settings };

interface Ctx {
  user: AppUser | null;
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

interface Initial {
  user: AppUser | null;
  profile: Profile | null;
}

export function AuthProvider({ children, initial }: { children: React.ReactNode; initial?: Initial }) {
  const configured = isSupabaseConfigured();
  const seeded = initial !== undefined;
  const [user, setUser] = useState<AppUser | null>(initial?.user ?? null);
  const [profile, setProfile] = useState<Profile | null>(initial?.profile ?? null);
  const [ready, setReady] = useState(seeded || !configured);
  const profileFor = useRef<string | null>(initial?.user?.id ?? null);

  useEffect(() => {
    if (!configured) return;
    const supabase = getBrowserClient();
    let alive = true;

    const load = async (u: User | null) => {
      if (!u) {
        profileFor.current = null;
        if (alive) setProfile(null);
        return;
      }
      if (profileFor.current === u.id) return;
      profileFor.current = u.id;
      const { data } = await supabase.from("profiles").select("username,avatar_url,settings").eq("id", u.id).maybeSingle();
      if (!alive) return;
      setProfile({
        username: data?.username || u.user_metadata?.username || u.user_metadata?.full_name || u.email?.split("@")[0] || "user",
        avatar_url: data?.avatar_url ?? u.user_metadata?.avatar_url ?? null,
        settings: (data?.settings as Settings) ?? {},
      });
    };

    // server-ku horey ayuu xogta u diray; kaliya haddii aan la diray ayaa browser-ku weydiinayaa
    if (!seeded) {
      supabase.auth.getSession().then(async ({ data }) => {
        if (!alive) return;
        const u = data.session?.user ?? null;
        setUser(u ? fromUser(u) : null);
        await load(u);
        if (alive) setReady(true);
      });
    }

    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "INITIAL_SESSION" && seeded) return;
      const u = session?.user ?? null;
      setUser(u ? fromUser(u) : null);
      if (event === "TOKEN_REFRESHED") return;
      setTimeout(() => void load(u), 0);
    });

    return () => {
      alive = false;
      sub.subscription.unsubscribe();
    };
  }, [configured, seeded]);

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

  const value = useMemo(
    () => ({ user, profile, ready, configured, updateSettings, updateUsername, signOut }),
    [user, profile, ready, configured, updateSettings, updateUsername, signOut]
  );

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}
