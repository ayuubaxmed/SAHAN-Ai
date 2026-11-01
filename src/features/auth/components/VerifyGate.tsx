"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/features/auth/AuthProvider";
import { getBrowserClient } from "@/lib/supabase/client";
import { isVerified } from "@/lib/verify";

export function VerifyGate() {
  const { user, signOut } = useAuth();
  const email = user?.email ?? "";
  const github = user?.app_metadata?.provider === "github";
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cool, setCool] = useState(0);

  useEffect(() => {
    if (cool <= 0) return;
    const t = setTimeout(() => setCool((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cool]);

  async function send() {
    setBusy(true);
    setError(null);
    const { error } = await getBrowserClient().auth.signInWithOtp({ email, options: { shouldCreateUser: false } });
    setBusy(false);
    if (error) return setError(/rate/i.test(error.message) ? "Email badan ayaa la diray. Sug daqiiqad." : error.message);
    setSent(true);
    setCool(30);
  }

  async function verifyCode() {
    setBusy(true);
    setError(null);
    const res = await fetch("/api/account/verify-code", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, token: code }),
    });
    const d = await res.json().catch(() => null);
    setBusy(false);
    if (!res.ok) return setError(d?.error ?? "Koodhku waa khalad.");
    await getBrowserClient().auth.refreshSession();
    window.location.href = "/";
  }

  async function check() {
    setBusy(true);
    setError(null);
    const fresh = (await getBrowserClient().auth.getUser()).data.user;
    setBusy(false);
    if (fresh && isVerified(fresh)) {
      await getBrowserClient().auth.refreshSession();
      window.location.href = "/";
    } else setError("Weli lama xaqiijin. Taabo linkiga email-ka.");
  }

  const btn = "h-11 w-full rounded-xl text-sm font-medium disabled:opacity-50";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--bg)] px-4">
      <div className="w-full max-w-sm text-center">
        <h1 className="text-2xl font-semibold tracking-tight">Xaqiiji account-kaaga</h1>
        <p className="mt-3 text-sm text-[var(--muted)]">
          Si aad u isticmaasho Sahan AI, waxaan email u dirnaa <span className="text-[var(--fg)]">{email}</span>.{" "}
          {github ? "Geli koodhka ku jira." : "Taabo linkiga ku jira."}
        </p>

        {!sent ? (
          <button onClick={send} disabled={busy} className={`${btn} mt-6 bg-[var(--accent)] text-[var(--accent-fg)]`}>
            {busy ? "Sug..." : github ? "Dir koodhka" : "Dir linkiga"}
          </button>
        ) : github ? (
          <>
            <input
              className="mt-6 h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--card)] px-3.5 text-center text-xl tracking-[0.4em] outline-none focus:border-white/40"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={8}
              placeholder="••••••"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            />
            <button onClick={verifyCode} disabled={busy || code.length < 6} className={`${btn} mt-3 bg-[var(--accent)] text-[var(--accent-fg)]`}>
              {busy ? "Sug..." : "Xaqiiji"}
            </button>
          </>
        ) : (
          <button onClick={check} disabled={busy} className={`${btn} mt-6 bg-[var(--accent)] text-[var(--accent-fg)]`}>
            {busy ? "Sug..." : "Waan taabtay linkiga"}
          </button>
        )}

        {sent && (
          <button onClick={send} disabled={busy || cool > 0} className={`${btn} mt-3 border border-[var(--border)] hover:bg-white/5`}>
            {cool > 0 ? `Dib u dir (${cool}s)` : "Dib u dir email-ka"}
          </button>
        )}
        {error && <p className="mt-3 text-sm text-red-400">{error}</p>}
        <button onClick={() => void signOut().then(() => (window.location.href = "/"))} className="mt-5 text-sm text-[var(--muted)] underline underline-offset-4">
          Ka bax
        </button>
      </div>
    </div>
  );
}
