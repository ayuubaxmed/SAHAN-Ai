"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Ico } from "@/features/chat/components/Icons";
import { getBrowserClient, isSupabaseConfigured } from "@/lib/supabase/client";

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden>
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z" />
    </svg>
  );
}

function GithubIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" />
    </svg>
  );
}

const input =
  "h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--card)] px-3.5 text-[15px] outline-none placeholder:text-[var(--muted)] focus:border-white/40";
const social =
  "flex h-11 w-full items-center justify-center gap-3 rounded-xl border border-[var(--border)] text-sm font-medium hover:bg-white/5 disabled:opacity-50";

function translate(msg: string) {
  if (/invalid login/i.test(msg)) return "Email ama password waa khalad.";
  if (/not confirmed/i.test(msg)) return "Email-kaaga weli lama xaqiijin. Hubi inbox-kaaga.";
  if (/rate limit/i.test(msg)) return "Email badan ayaa la diray. Isku day daqiiqado ka dib.";
  if (/already registered/i.test(msg)) return "Email-kan hore ayaa loo diiwaan geliyay. Gal.";
  return msg;
}

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const signup = mode === "signup";
  const ok = isSupabaseConfigured();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [needConfirm, setNeedConfirm] = useState(false);
  const [cool, setCool] = useState(0);
  const [code, setCode] = useState("");
  const [agree, setAgree] = useState(false);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("msg") === "verified") {
      setNotice("Email-kaaga waa la xaqiijiyay. Hadda gal.");
    }
  }, []);

  useEffect(() => {
    if (cool <= 0) return;
    const t = setTimeout(() => setCool((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cool]);

  const redirectTo = () => `${window.location.origin}/auth/callback`;

  function validate() {
    if (signup && name.trim().length < 2) return "Geli magacaaga.";
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return "Email-ku sax maaha.";
    if (password.length < 8) return "Password-ku waa inuu ahaadaa ugu yaraan 8 xaraf.";
    return null;
  }

  async function oauth(provider: "google" | "github") {
    setError(null);
    if (!ok) return setError("Supabase weli lama dhisin (.env.local).");
    if (signup) localStorage.setItem("sahan:terms", "1");
    setBusy(true);
    const { error } = await getBrowserClient().auth.signInWithOAuth({ provider, options: { redirectTo: redirectTo() } });
    if (error) {
      setError(translate(error.message));
      setBusy(false);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);
    const err = validate();
    setError(err);
    if (err) return;
    if (signup && !agree) return setError("Marka hore calaamadi ogolaanshaha shuruudaha.");
    if (!ok) return setError("Supabase weli lama dhisin (.env.local).");

    setBusy(true);
    const supabase = getBrowserClient();

    if (signup) {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: { data: { username: name.trim(), terms_accepted_at: new Date().toISOString() } },
      });
      setBusy(false);
      if (error) return setError(translate(error.message));
      if (data.user && data.user.identities?.length === 0) return setError("Email-kan hore ayaa loo diiwaan geliyay. Gal.");
      if (data.session) {
        router.replace("/");
        router.refresh();
        return;
      }
      setSentTo(email.trim());
      setCool(30);
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      setBusy(false);
      if (error) {
        if (/not confirmed/i.test(error.message)) {
          await getBrowserClient().auth.resend({ type: "signup", email: email.trim() });
          setError(null);
          setNotice("Koodh cusub ayaa laguu diray.");
          setSentTo(email.trim());
          setCool(30);
          return;
        }
        return setError(translate(error.message));
      }
      router.replace("/");
      router.refresh();
    }
  }

  async function resend() {
    const to = sentTo ?? email.trim();
    if (!to || cool > 0) return;
    const { error } = await getBrowserClient().auth.resend({ type: "signup", email: to });
    if (error) setError(translate(error.message));
    else {
      setError(null);
      setNotice("Email cusub ayaa la diray.");
      setCool(30);
    }
  }

  async function verify() {
    if (!sentTo) return;
    setBusy(true);
    setError(null);
    const { error } = await getBrowserClient().auth.verifyOtp({ email: sentTo, token: code, type: "signup" });
    setBusy(false);
    if (error) return setError(/expired|invalid/i.test(error.message) ? "Koodhku waa khalad ama wuu dhacay. Dib u dir." : translate(error.message));
    router.replace("/");
    router.refresh();
  }

  const header = (
    <header className="flex h-14 items-center justify-between px-4 pt-[env(safe-area-inset-top)]">
      <Link href="/" className="rounded-md p-2 text-[var(--muted)] hover:bg-white/10 hover:text-[var(--fg)]" title="Dib u noqo">
        <Ico.Back />
      </Link>
      <span className="text-sm font-semibold tracking-tight">Sahan AI</span>
      <span className="w-9" />
    </header>
  );

  if (sentTo) {
    return (
      <div className="flex min-h-dvh flex-col">
        {header}
        <main className="flex flex-1 items-center justify-center px-4 pb-16">
          <div className="w-full max-w-sm text-center">
            <h1 className="text-2xl font-semibold tracking-tight">Geli koodhka</h1>
            <p className="mt-3 text-sm text-[var(--muted)]">
              Waxaan koodh u dirnay <span className="text-[var(--fg)]">{sentTo}</span>. Geli koodhka email-kaaga ku jira.
            </p>
            <input
              className={`${input} mt-6 text-center text-xl tracking-[0.4em]`}
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={8}
              placeholder="••••••"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            />
            {error && <p className="mt-3 text-sm text-red-400">{error}</p>}
            {notice && !error && <p className="mt-3 text-sm text-[var(--muted)]">{notice}</p>}
            <button onClick={verify} disabled={busy || code.length < 6} className="mt-4 h-11 w-full rounded-xl bg-[var(--accent)] text-sm font-medium text-[var(--accent-fg)] disabled:opacity-50">
              {busy ? "Sug..." : "Xaqiiji"}
            </button>
            <button onClick={resend} disabled={cool > 0} className="mt-3 h-11 w-full rounded-xl border border-[var(--border)] text-sm font-medium hover:bg-white/5 disabled:opacity-50">
              {cool > 0 ? `Dib u dir koodhka (${cool}s)` : "Dib u dir koodhka"}
            </button>
            <button onClick={() => { setSentTo(null); setCode(""); setError(null); }} className="mt-4 text-sm text-[var(--muted)] underline underline-offset-4">
              Beddel email-ka
            </button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh flex-col">
      {header}
      <main className="flex flex-1 items-center justify-center px-4 pb-16">
        <div className="w-full max-w-sm">
          <h1 className="text-center text-2xl font-semibold tracking-tight">{signup ? "Samee account" : "Soo dhawoow"}</h1>
          <p className="mt-2 text-center text-sm text-[var(--muted)]">
            {signup ? "Ku bilow Sahan AI daqiiqad gudaheed." : "Gal si aad u sii wadato chat-kaaga."}
          </p>

          {!ok && (
            <p className="mt-4 rounded-lg border border-[var(--border)] p-3 text-xs text-[var(--muted)]">
              Supabase weli lama dhisin. Ku dar URL iyo key `.env.local`, kadibna dib u bilow server-ka.
            </p>
          )}

          {signup && (
          <label className="mt-6 flex items-start gap-2.5 text-xs leading-5 text-[var(--muted)]">
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--accent)]" />
            <span>
              Waan akhriyay oo waan ogolahay{" "}
              <Link href="/terms" className="text-[var(--fg)] underline underline-offset-2">Shuruudaha Isticmaalka</Link> iyo{" "}
              <Link href="/privacy" className="text-[var(--fg)] underline underline-offset-2">Qaanuunka Asturnaanta</Link>.
            </span>
          </label>
          )}

          <div className="mt-4 space-y-3">
            <button type="button" disabled={busy || (signup && !agree)} onClick={() => oauth("google")} className={social}>
              <GoogleIcon /> Ku sii wad Google
            </button>
            <button type="button" disabled={busy || (signup && !agree)} onClick={() => oauth("github")} className={social}>
              <GithubIcon /> Ku sii wad GitHub
            </button>
          </div>

          <div className="my-5 flex items-center gap-3 text-xs text-[var(--muted)]">
            <span className="h-px flex-1 bg-[var(--border)]" /> ama <span className="h-px flex-1 bg-[var(--border)]" />
          </div>

          <form onSubmit={submit} className="space-y-3" noValidate>
            {signup && <input className={input} placeholder="Magacaaga" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />}
            <input className={input} type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
            <div className="relative">
              <input
                className={`${input} pr-16`}
                type={show ? "text" : "password"}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={signup ? "new-password" : "current-password"}
              />
              <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[var(--muted)] hover:text-[var(--fg)]">
                {show ? "Qari" : "Muuji"}
              </button>
            </div>

            {error && <p className="text-sm text-red-400">{error}</p>}
            {notice && !error && <p className="text-sm text-[var(--muted)]">{notice}</p>}
            {needConfirm && (
              <button type="button" onClick={resend} disabled={cool > 0} className="text-sm underline underline-offset-4 disabled:opacity-50">
                {cool > 0 ? `Dib u dir (${cool}s)` : "Dib u dir email-ka xaqiijinta"}
              </button>
            )}

            <button type="submit" disabled={busy} className="h-11 w-full rounded-xl bg-[var(--accent)] text-sm font-medium text-[var(--accent-fg)] disabled:opacity-60">
              {busy ? "Sug..." : signup ? "Samee account" : "Sii wad"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[var(--muted)]">
            {signup ? "Hore u leedahay account?" : "Account ma lihid?"}{" "}
            <Link href={signup ? "/login" : "/signup"} className="text-[var(--fg)] underline underline-offset-4">
              {signup ? "Gal" : "Is diiwaangeli"}
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
