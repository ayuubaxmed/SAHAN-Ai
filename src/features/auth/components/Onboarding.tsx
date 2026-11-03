"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useI18n } from "@/i18n/I18nProvider";
import { getBrowserClient } from "@/lib/supabase/client";

interface Props {
  email: string;
  github: boolean;
  needTerms: boolean;
  needEmail: boolean;
}

const btn = "h-11 w-full rounded-xl text-sm font-medium disabled:opacity-50";
const primary = `${btn} bg-[var(--accent)] text-[var(--accent-fg)]`;

export function Onboarding({ email, github, needTerms, needEmail }: Props) {
  const { t } = useI18n();
  const [agree, setAgree] = useState(false);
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

  async function acceptTerms() {
    setBusy(true);
    setError(null);
    const sb = getBrowserClient();
    const { error } = await sb.auth.updateUser({ data: { terms_accepted_at: new Date().toISOString() } });
    if (error) {
      setBusy(false);
      return setError(error.message);
    }
    await sb.auth.refreshSession();
    window.location.href = "/verify";
  }

  // qofka ka yimid bogga signup (Google/GitHub) horey ayuu u ogolaaday
  useEffect(() => {
    if (needTerms && localStorage.getItem("sahan:terms") === "1") {
      localStorage.removeItem("sahan:terms");
      void acceptTerms();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function send() {
    setBusy(true);
    setError(null);
    const { error } = await getBrowserClient().auth.signInWithOtp({ email, options: { shouldCreateUser: false } });
    setBusy(false);
    if (error) return setError(/rate/i.test(error.message) ? t("Email badan ayaa la diray. Sug daqiiqad.") : error.message);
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
    if (!res.ok) return setError(d?.error ?? t("Koodhku waa khalad."));
    await getBrowserClient().auth.refreshSession();
    window.location.href = "/";
  }

  async function check() {
    setBusy(true);
    setError(null);
    await getBrowserClient().auth.refreshSession();
    setBusy(false);
    window.location.href = "/verify";
  }

  async function leave() {
    await getBrowserClient().auth.signOut();
    window.location.href = "/";
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex h-14 items-center justify-center pt-[env(safe-area-inset-top)]">
        <span className="text-sm font-semibold tracking-tight">Sahan AI</span>
      </header>
      <main className="flex flex-1 items-center justify-center px-4 pb-16">
        <div className="w-full max-w-sm text-center">
          {needTerms ? (
            <>
              <h1 className="text-2xl font-semibold tracking-tight">{t("Dhammaystir account-kaaga")}</h1>
              <label className="mt-6 flex items-start gap-2.5 text-left text-xs leading-5 text-[var(--muted)]">
                <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--accent)]" />
                <span>
                  {t("Waan akhriyay oo waan ogolahay")}{" "}
                  <Link href="/terms" className="text-[var(--fg)] underline underline-offset-2">{t("Shuruudaha Isticmaalka")}</Link> {t("iyo")}{" "}
                  <Link href="/privacy" className="text-[var(--fg)] underline underline-offset-2">{t("Qaanuunka Asturnaanta")}</Link>.
                </span>
              </label>
              <button onClick={acceptTerms} disabled={busy || !agree} className={`${primary} mt-5`}>
                {busy ? t("Sug...") : t("Sii wad")}
              </button>
            </>
          ) : (
            <>
              <h1 className="text-2xl font-semibold tracking-tight">{t("Xaqiiji account-kaaga")}</h1>
              <p className="mt-3 text-sm text-[var(--muted)]">
                {t("Waxaan email u dirnaa")} <span className="text-[var(--fg)]">{email}</span>. {github ? t("Geli koodhka ku jira.") : t("Taabo linkiga ku jira.")}
              </p>
              {!sent ? (
                <button onClick={send} disabled={busy || !needEmail} className={`${primary} mt-6`}>
                  {busy ? t("Sug...") : github ? t("Dir koodhka") : t("Dir linkiga")}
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
                  <button onClick={verifyCode} disabled={busy || code.length < 6} className={`${primary} mt-3`}>
                    {busy ? t("Sug...") : t("Xaqiiji")}
                  </button>
                </>
              ) : (
                <button onClick={check} disabled={busy} className={`${primary} mt-6`}>
                  {busy ? t("Sug...") : t("Waan taabtay linkiga")}
                </button>
              )}
              {sent && (
                <button onClick={send} disabled={busy || cool > 0} className={`${btn} mt-3 border border-[var(--border)] hover:bg-white/5`}>
                  {cool > 0 ? t("Dib u dir ({n}s)", { n: cool }) : t("Dib u dir email-ka")}
                </button>
              )}
            </>
          )}
          {error && <p className="mt-3 text-sm text-red-400">{error}</p>}
          <button onClick={leave} className="mt-5 text-sm text-[var(--muted)] underline underline-offset-4">
            {t("Ka bax")}
          </button>
        </div>
      </main>
    </div>
  );
}
