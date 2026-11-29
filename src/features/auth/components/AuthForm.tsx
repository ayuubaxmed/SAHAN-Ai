"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Ico } from "@/features/chat/components/Icons";
import { useI18n } from "@/i18n/I18nProvider";
import { getBrowserClient, isSupabaseConfigured } from "@/lib/supabase/client";

function GoogleIcon() { return <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z"/><path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z"/></svg>; }
function GithubIcon() { return <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76-.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z"/></svg>; }

const field = "h-11 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3.5 text-[15px] outline-none placeholder:text-[var(--muted)] focus:border-white/40";
const input = `w-full ${field}`;
const social = "flex h-11 w-full items-center justify-center gap-3 rounded-xl border border-[var(--border)] text-sm font-medium hover:bg-white/5 disabled:opacity-50";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const { t } = useI18n();
  const router = useRouter();
  const signup = mode === "signup";
  const ok = isSupabaseConfigured();
  const [method, setMethod] = useState<"email" | "phone">("email");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("+252");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [show, setShow] = useState(false);
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [emailCodeSent, setEmailCodeSent] = useState(false);
  const [phoneCodeSent, setPhoneCodeSent] = useState(false);
  const [phoneRequestId, setPhoneRequestId] = useState("");
  const [phoneTicket, setPhoneTicket] = useState("");
  const [cool, setCool] = useState(0);
  const [focused, setFocused] = useState(false);
  const verifyLock = useRef(false);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("msg") === "verified") setNotice(t("Email-kaaga waa la xaqiijiyay. Hadda gal."));
  }, [t]);
  useEffect(() => { if (cool <= 0) return; const i = setTimeout(() => setCool(c => c - 1), 1000); return () => clearTimeout(i); }, [cool]);

  const typing = focused || !!(name || email || phone || password || code);
  const redirectTo = () => `${window.location.origin}/auth/callback`;
  const blur = () => setTimeout(() => setFocused(false), 250);
  const tr = (msg: string) => {
    if (/invalid login/i.test(msg)) return t("Email ama password waa khalad.");
    if (/not confirmed/i.test(msg)) return t("Email-kaaga weli lama xaqiijin. Hubi inbox-kaaga.");
    if (/rate limit/i.test(msg)) return t("Email badan ayaa la diray. Isku day daqiiqado ka dib.");
    if (/already registered/i.test(msg)) return t("Email-kan hore ayaa loo diiwaan geliyay. Gal.");
    return msg;
  };
  function validateEmail() {
    if (signup && name.trim().length < 2) return t("Geli magacaaga.");
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return t("Email-ku sax maaha.");
    if (password.length < 8) return t("Password-ku waa inuu ahaadaa ugu yaraan 8 xaraf.");
    return null;
  }
  function validatePhone() {
    if (!name.trim() || name.trim().length < 2) return t("Geli magacaaga.");
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 7 || digits.length > 15) return t("Lambarka telefoonku sax maaha.");
    if (password.length < 8) return t("Password-ku waa inuu ahaadaa ugu yaraan 8 xaraf.");
    return null;
  }
  async function oauth(provider: "google" | "github") {
    setError(null);
    if (!ok) return setError(t("Supabase weli lama dhisin (.env.local)."));
    setBusy(true);
    if (signup) localStorage.setItem("sahan:terms", "1");
    const { error } = await getBrowserClient().auth.signInWithOAuth({ provider, options: { redirectTo: redirectTo() } });
    if (error) { setError(tr(error.message)); setBusy(false); }
  }

  async function sendEmailCode() {
    setNotice(null); const err = validateEmail(); setError(err);
    if (err) return;
    if (!agree) return setError(t("Marka hore calaamadi ogolaanshaha shuruudaha."));
    if (!ok) return setError(t("Supabase weli lama dhisin (.env.local)."));
    setBusy(true);
    const { data, error } = await getBrowserClient().auth.signUp({ email: email.trim(), password, options: { data: { username: name.trim(), terms_accepted_at: new Date().toISOString() } } });
    setBusy(false);
    if (error) return setError(tr(error.message));
    if (data.user && data.user.identities?.length === 0) return setError(t("Email-kan hore ayaa loo diiwaan geliyay. Gal."));
    if (data.session) { router.replace("/"); router.refresh(); return; }
    setEmailCodeSent(true); setCool(30); setNotice(t("Koodh ayaa laguu diray. Geli koodhka."));
  }
  async function resendEmail() {
    if (cool > 0) return;
    const { error } = await getBrowserClient().auth.resend({ type: "signup", email: email.trim() });
    if (error) return setError(tr(error.message)); setError(null); setNotice(t("Koodh cusub ayaa laguu diray.")); setCool(30);
  }
  async function verifyEmail() {
    const { error } = await getBrowserClient().auth.verifyOtp({ email: email.trim(), token: code, type: "signup" });
    if (error) return setError(/expired|invalid/i.test(error.message) ? t("Koodhku waa khalad ama wuu dhacay. Dib u dir.") : tr(error.message));
    router.replace("/"); router.refresh();
  }

  async function sendPhoneCode() {
    setError(null); setNotice(null); const err = validatePhone(); if (err) return setError(err);
    if (!agree) return setError(t("Marka hore calaamadi ogolaanshaha shuruudaha."));
    setBusy(true);
    try {
      const normalized = country + phone.replace(/^0+|\s|-/g, "");
      const res = await fetch("/api/auth/phone/send", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: name.trim(), phone: normalized, password }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || t("Koodhka lama dirin."));
      setPhoneRequestId(data.requestId); setPhoneTicket(data.ticket); setPhoneCodeSent(true); setCool(30); setNotice(t("Koodh 6-god ah ayaa laguu diray FARIIN."));
    } catch (e) { setError(e instanceof Error ? e.message : t("Koodhka lama dirin.")); }
    finally { setBusy(false); }
  }
  async function resendPhoneCode() {
    if (cool > 0) return;
    setBusy(true);
    try {
      const res = await fetch("/api/auth/phone/send", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: name.trim(), phone: country + phone.replace(/^0+|\s|-/g, ""), password }) });
      const data = await res.json(); if (!res.ok) throw new Error(data.error || t("Koodhka lama dirin."));
      setPhoneRequestId(data.requestId); setPhoneTicket(data.ticket); setCool(30); setError(null); setNotice(t("Koodh cusub ayaa laguu diray FARIIN."));
    } catch (e) { setError(e instanceof Error ? e.message : t("Koodhka lama dirin.")); }
    finally { setBusy(false); }
  }
  async function verifyPhoneAuto(value: string) {
    if (value.length !== 6 || verifyLock.current) return;
    verifyLock.current = true; setBusy(true); setError(null);
    try {
      const res = await fetch("/api/auth/phone/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ requestId: phoneRequestId, ticket: phoneTicket, phone: country + phone.replace(/^0+|\s|-/g, ""), code: value, name: name.trim(), password }) });
      const data = await res.json(); if (!res.ok) throw new Error(data.error || t("Xaqiijintu way fashilantay."));
      const { error: loginError } = await getBrowserClient().auth.signInWithPassword({ phone: country + phone.replace(/^0+|\s|-/g, ""), password });
      if (loginError) throw new Error(loginError.message);
      router.replace("/"); router.refresh();
    } catch (e) { setError(e instanceof Error ? e.message : t("Xaqiijintu way fashilantay.")); verifyLock.current = false; setBusy(false); }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setNotice(null);
    if (signup) {
      if (method === "phone") return phoneCodeSent ? setError(t("Koodhka si toos ah ayaa loo xaqiijinayaa marka 6-god la geliyo.")) : sendPhoneCode();
      if (!emailCodeSent) return sendEmailCode();
      if (code.length !== 6) return setError(t("Geli koodhka 6-god ah."));
      setBusy(true); await verifyEmail(); setBusy(false); return;
    }
    if (method === "phone") {
      const digits = phone.replace(/\D/g, "");
      if (digits.length < 7 || digits.length > 15) return setError(t("Lambarka telefoonku sax maaha."));
      if (password.length < 8) return setError(t("Password-ku waa inuu ahaadaa ugu yaraan 8 xaraf."));
      if (!ok) return setError(t("Supabase weli lama dhisin (.env.local)."));
      setBusy(true);
      const { error } = await getBrowserClient().auth.signInWithPassword({ phone: country + phone.replace(/^0+|\s|-/g, ""), password });
      setBusy(false);
      if (error) return setError(tr(error.message));
      router.replace("/"); router.refresh(); return;
    }
    const err = validateEmail(); setError(err); if (err) return;
    if (!ok) return setError(t("Supabase weli lama dhisin (.env.local)."));
    setBusy(true);
    const { error } = await getBrowserClient().auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (error) return setError(tr(error.message));
    router.replace("/"); router.refresh();
  }

  const masked = phone.length > 4 ? phone.slice(0, 3) + "*****" + phone.slice(-2) : phone;
  return <div className="flex min-h-dvh flex-col">
    <header className="flex h-14 items-center justify-between px-4 pt-[env(safe-area-inset-top)]"><Link href="/" className="rounded-md p-2 text-[var(--muted)] hover:bg-white/10 hover:text-[var(--fg)]" title={t("Dib u noqo")}><Ico.Back /></Link><span className="text-sm font-semibold tracking-tight">Sahan AI</span><span className="w-9"/></header>
    <main className="flex flex-1 items-center justify-center px-4 pb-16"><div className="w-full max-w-sm">
      <h1 className="text-center text-2xl font-semibold tracking-tight">{signup ? t("Samee account") : t("Soo dhawoow")}</h1>
      <p className="mt-2 text-center text-sm text-[var(--muted)]">{signup ? t("Ku bilow Sahan AI daqiiqad gudaheed.") : t("Gal si aad u sii wadato chat-kaaga.")}</p>
      {!ok && <p className="mt-4 rounded-lg border border-[var(--border)] p-3 text-xs text-[var(--muted)]">{t("Supabase weli lama dhisin. Ku dar URL iyo key `.env.local`, kadibna dib u bilow server-ka.")}</p>}
      {!typing && <><div className="mt-8 space-y-3"><button type="button" disabled={busy || (signup && !agree)} onClick={() => oauth("google")} className={social}><GoogleIcon/> {t("Ku sii wad Google")}</button><button type="button" disabled={busy || (signup && !agree)} onClick={() => oauth("github")} className={social}><GithubIcon/> {t("Ku sii wad GitHub")}</button></div><div className="my-5 flex items-center gap-3 text-xs text-[var(--muted)]"><span className="h-px flex-1 bg-[var(--border)]"/>{t("ama")}<span className="h-px flex-1 bg-[var(--border)]"/></div></>}
      {<div className="mb-3 grid grid-cols-2 rounded-xl border border-[var(--border)] p-1"><button type="button" onClick={()=>{setMethod("email");setCode("");setError(null);}} className={`rounded-lg py-2 text-sm ${method==="email"?"bg-[var(--accent)] text-[var(--accent-fg)]":""}`}>{t("Email")}</button><button type="button" onClick={()=>{setMethod("phone");setCode("");setError(null);}} className={`rounded-lg py-2 text-sm ${method==="phone"?"bg-[var(--accent)] text-[var(--accent-fg)]":""}`}>{t("Telefoon")}</button></div>}
      <form onSubmit={submit} className={`space-y-3 ${typing?"mt-8":""}`} noValidate>
        {signup && <input className={input} placeholder={t("Magacaaga")} value={name} onChange={e=>setName(e.target.value)} onFocus={()=>setFocused(true)} onBlur={blur} autoComplete="name"/>}
        {method==="email" ? <input className={input} type="email" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} onFocus={()=>setFocused(true)} onBlur={blur} autoComplete="email"/> : <div className="flex gap-2"><select className={`${field} w-28 shrink-0`} value={country} onChange={e=>setCountry(e.target.value)} aria-label={t("Country code")}><option value="+252">🇸🇴 +252</option><option value="+254">🇰🇪 +254</option><option value="+251">🇪🇹 +251</option><option value="+1">🇺🇸 +1</option><option value="+44">🇬🇧 +44</option><option value="+971">🇦🇪 +971</option></select><input className={`${field} min-w-0 flex-1`} type="tel" placeholder={t("Lambarka telefoonka")} value={phone} onChange={e=>setPhone(e.target.value.replace(/[^0-9]/g,""))} onFocus={()=>setFocused(true)} onBlur={blur} autoComplete="tel" inputMode="tel"/></div>}
        <div className="relative"><input className={`${input} pr-16`} type={show?"text":"password"} placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} onFocus={()=>setFocused(true)} onBlur={blur} autoComplete={signup?"new-password":"current-password"}/><button type="button" onClick={()=>setShow(s=>!s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[var(--muted)] hover:text-[var(--fg)]">{show?t("Qari"):t("Muuji")}</button></div>
        {((signup && method==="email" && emailCodeSent) || (signup && method==="phone" && phoneCodeSent)) && <><p className="text-xs text-[var(--muted)]">{method==="phone"?`We sent code via Farriin ${masked}`:t("Koodh ayaa email-ka laguugu diray.")}</p><input className={`${input} text-center tracking-[0.4em]`} inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="••••••" value={code} onChange={e=>{const v=e.target.value.replace(/\D/g,"").slice(0,6);setCode(v);if(method==="phone")void verifyPhoneAuto(v);}} onFocus={()=>setFocused(true)} onBlur={blur}/><button type="button" disabled={busy||cool>0} onClick={method==="phone"?resendPhoneCode:resendEmail} className="text-sm underline disabled:no-underline disabled:text-[var(--muted)]">{cool>0?`${t("Dib u dir")} (${cool}s)`:t("Dib u dir koodh")}</button></>}
        {signup && <label className="flex items-start gap-2.5 text-xs leading-5 text-[var(--muted)]"><input type="checkbox" checked={agree} onChange={e=>setAgree(e.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--accent)]"/><span>{t("Waan akhriyay oo waan ogolahay")}{" "}<Link href="/terms" className="text-[var(--fg)] underline underline-offset-2">{t("Shuruudaha Isticmaalka")}</Link> {t("iyo")}{" "}<Link href="/privacy" className="text-[var(--fg)] underline underline-offset-2">{t("Qaanuunka Asturnaanta")}</Link>.</span></label>}
        {error && <p className="text-sm text-red-400">{error}</p>}{notice && !error && <p className="text-sm text-[var(--muted)]">{notice}</p>}
        <button type="submit" disabled={busy} className="h-11 w-full rounded-xl bg-[var(--accent)] text-sm font-medium text-[var(--accent-fg)] disabled:opacity-60">{busy?t("Sug..."):signup?(method==="phone"?(phoneCodeSent?t("Koodhka 6-god ah"):t("Dir koodh")):(emailCodeSent?t("Xaqiiji email-ka"):t("Dir koodh"))):t("Sii wad")}</button>
      </form>
      <p className="mt-6 text-center text-sm text-[var(--muted)]">{signup?t("Hore u leedahay account?"):t("Account ma lihid?")}{" "}<Link href={signup?"/login":"/signup"} className="text-[var(--fg)] underline underline-offset-4">{signup?t("Gal"):t("Is diiwaan geli")}</Link></p>
    </div></main>
  </div>;
}
