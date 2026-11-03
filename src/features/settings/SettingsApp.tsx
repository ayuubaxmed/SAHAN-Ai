"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { ACCENTS, useAuth, type Settings } from "@/features/auth/AuthProvider";
import { Avatar } from "@/features/auth/components/Avatar";
import { Ico } from "@/features/chat/components/Icons";
import { clearChats, loadChatsFull } from "@/features/chat/storage";
import { useI18n } from "@/i18n/I18nProvider";
import { LANGS, LANG_COOKIE } from "@/i18n/languages";
import { getBrowserClient } from "@/lib/supabase/client";

const box = "divide-y divide-[var(--border)] overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)]";
const field =
  "w-full rounded-xl border border-[var(--border)] bg-[var(--card)] px-3.5 py-2.5 text-[15px] outline-none placeholder:text-[var(--muted)] focus:border-white/40";
const primary = "h-11 w-full rounded-xl bg-[var(--accent)] text-sm font-medium text-[var(--accent-fg)] disabled:opacity-50";

function Shell({ title, back, children }: { title: string; back: string; children: ReactNode }) {
  const { t } = useI18n();
  return (
    <div className="mx-auto min-h-dvh max-w-xl px-4 pb-12">
      <header className="relative flex h-14 items-center justify-center pt-[env(safe-area-inset-top)]">
        <Link href={back} className="absolute left-0 rounded-full bg-[var(--card)] p-2.5 hover:bg-white/10" title={t("Dib u noqo")}>
          <Ico.Back />
        </Link>
        <h1 className="text-base font-semibold">{t(title)}</h1>
      </header>
      <div className="mt-4 space-y-5">{children}</div>
    </div>
  );
}

function Row({ label, value, href, onClick, danger }: { label: string; value?: ReactNode; href?: string; onClick?: () => void; danger?: boolean }) {
  const { t } = useI18n();
  const cls = `flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left text-[15px] ${danger ? "text-red-400" : ""}`;
  const inner = (
    <>
      <span>{t(label)}</span>
      <span className="flex min-w-0 items-center gap-2 truncate text-sm text-[var(--muted)]">
        {value}
        {(href || onClick) && !danger && <Ico.Right />}
      </span>
    </>
  );
  if (href) return <Link href={href} className={cls}>{inner}</Link>;
  if (onClick) return <button onClick={onClick} className={cls}>{inner}</button>;
  return <div className={cls}>{inner}</div>;
}

function Toggle({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button onClick={() => onChange(!on)} className={`h-7 w-12 rounded-full p-0.5 transition ${on ? "bg-[var(--accent)]" : "bg-white/20"}`} role="switch" aria-checked={on}>
      <span className={`block h-6 w-6 rounded-full transition ${on ? "translate-x-5 bg-black" : "bg-white"}`} />
    </button>
  );
}

function Select({ value, options, onChange }: { value: string; options: [string, string][]; onChange: (v: string) => void }) {
  const { t } = useI18n();
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} className="rounded-lg bg-transparent text-sm text-[var(--muted)] outline-none">
      {options.map(([v, l]) => (
        <option key={v} value={v} className="bg-[#111] text-white">
          {t(l)}
        </option>
      ))}
    </select>
  );
}

function Confirm({ title, text, ok, danger, busy, onCancel, onOk }: { title: string; text: string; ok: string; danger?: boolean; busy?: boolean; onCancel: () => void; onOk: () => void }) {
  const { t } = useI18n();
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-6">
      <div className="w-full max-w-xs rounded-3xl border border-[var(--border)] bg-[var(--card)] p-5">
        <h2 className="text-lg font-semibold">{t(title)}</h2>
        <p className="mt-2 text-sm text-[var(--muted)]">{t(text)}</p>
        <button disabled={busy} onClick={onOk} className={`mt-5 h-11 w-full rounded-full text-sm font-medium disabled:opacity-60 ${danger ? "bg-red-500 text-white" : "bg-[var(--accent)] text-[var(--accent-fg)]"}`}>
          {busy ? t("Sug...") : t(ok)}
        </button>
        <button onClick={onCancel} className="mt-2 h-10 w-full text-sm">{t("Jooji")}</button>
      </div>
    </div>
  );
}

function SaveButton({ onSave }: { onSave: () => Promise<void> }) {
  const { t } = useI18n();
  const [state, setState] = useState<"idle" | "busy" | "saved">("idle");
  return (
    <button
      className={primary}
      disabled={state === "busy"}
      onClick={async () => {
        setState("busy");
        await onSave();
        setState("saved");
      }}
    >
      {state === "saved" ? t("Waa la keydiyay") : t("Keydi")}
    </button>
  );
}

const TONES: [string, string][] = [["default", "Caadi"], ["friendly", "Saaxiibtinimo"], ["concise", "Kooban"], ["professional", "Xirfadeed"]];

function Personalization() {
  const { t } = useI18n();
  const { profile, updateSettings } = useAuth();
  const s = profile!.settings;
  const [tone, setTone] = useState(s.tone ?? "default");
  const [instructions, setInstructions] = useState(s.instructions ?? "");
  return (
    <Shell title="Habayn shakhsi" back="/settings">
      <div className={box}>
        <div className="flex items-center justify-between px-4 py-3.5 text-[15px]">
          <span>{t("Qaabka hadalka")}</span>
          <Select value={tone} options={TONES} onChange={(v) => setTone(v as NonNullable<Settings["tone"]>)} />
        </div>
      </div>
      <div>
        <p className="mb-2 px-1 text-sm text-[var(--muted)]">{t("Tilmaamo gaar ah")}</p>
        <textarea className={`${field} min-h-32 resize-none`} placeholder={t("Wax kasta oo aad rabto in AI-gu ka tixgeliyo jawaabihiisa.")} value={instructions} onChange={(e) => setInstructions(e.target.value)} />
      </div>
      <SaveButton onSave={() => updateSettings({ tone, instructions })} />
    </Shell>
  );
}

function Memory() {
  const { t } = useI18n();
  const { profile, updateSettings } = useAuth();
  const s = profile!.settings;
  const [on, setOn] = useState(s.memory !== false);
  const [nickname, setNickname] = useState(s.nickname ?? "");
  const [occupation, setOccupation] = useState(s.occupation ?? "");
  const [about, setAbout] = useState(s.about ?? "");
  return (
    <Shell title="Xusuus" back="/settings">
      <div className={box}>
        <div className="flex items-center justify-between px-4 py-3.5 text-[15px]">
          <span>{t("Shid xusuusta")}</span>
          <Toggle on={on} onChange={setOn} />
        </div>
      </div>
      <p className="px-1 text-sm text-[var(--muted)]">{t("AI-gu wuxuu isticmaalayaa macluumaadkan si jawaabihiisu kuugu habboonaadaan.")}</p>
      <input className={field} placeholder={t("Naanaysta")} value={nickname} onChange={(e) => setNickname(e.target.value)} />
      <input className={field} placeholder={t("Shaqadaada")} value={occupation} onChange={(e) => setOccupation(e.target.value)} />
      <textarea className={`${field} min-h-28 resize-none`} placeholder={t("Wax dheeraad ah oo kuu gaar ah")} value={about} onChange={(e) => setAbout(e.target.value)} />
      <SaveButton onSave={() => updateSettings({ memory: on, nickname, occupation, about })} />
    </Shell>
  );
}

function Capabilities() {
  const { t } = useI18n();
  const { profile, updateSettings } = useAuth();
  const s = profile!.settings;
  const [web, setWeb] = useState(s.webSearch !== false);
  const [think, setThink] = useState(s.showThinking !== false);
  return (
    <Shell title="Awoodaha" back="/settings">
      <div className={box}>
        <div className="flex items-center justify-between gap-4 px-4 py-3.5 text-[15px]">
          <span>
            {t("Raadinta web-ka (toos)")}
            <span className="block text-xs text-[var(--muted)]">{t("AI-gu isagu ayuu go'aansadaa marka su'aashu u baahan tahay raadin.")}</span>
          </span>
          <Toggle on={web} onChange={(v) => { setWeb(v); void updateSettings({ webSearch: v }); }} />
        </div>
        <div className="flex items-center justify-between gap-4 px-4 py-3.5 text-[15px]">
          <span>
            {t("Tus tallaabooyinka fikirka")}
            <span className="block text-xs text-[var(--muted)]">{t("Arag waxa AI-gu qabanayo inta uu jawaabayo.")}</span>
          </span>
          <Toggle on={think} onChange={(v) => { setThink(v); void updateSettings({ showThinking: v }); }} />
        </div>
      </div>
    </Shell>
  );
}

function General() {
  const { t, lang } = useI18n();
  const router = useRouter();
  const { updateSettings } = useAuth();
  async function pick(code: string) {
    document.cookie = `${LANG_COOKIE}=${code}; path=/; max-age=31536000; samesite=lax`;
    await updateSettings({ uiLang: code });
    router.refresh();
  }
  return (
    <Shell title="Guud" back="/settings">
      <div>
        <p className="mb-2 px-1 text-sm text-[var(--muted)]">{t("Luuqadda app-ka")}</p>
        <div className={box}>
          {LANGS.map((l) => (
            <button key={l.code} onClick={() => pick(l.code)} className="flex w-full items-center justify-between px-4 py-3 text-left text-[15px]">
              <span>{l.name}</span>
              {l.code === lang && <Ico.Check />}
            </button>
          ))}
        </div>
      </div>
      <p className="px-1 text-sm text-[var(--muted)]">{t("AI-gu wuxuu ku jawaabaa luuqadda aad wax ku weydiiso.")}</p>
    </Shell>
  );
}

function Profile() {
  const { t } = useI18n();
  const { user, profile, updateUsername } = useAuth();
  const [name, setName] = useState(profile!.username);
  return (
    <Shell title="Profile" back="/settings">
      <div className="flex justify-center">
        <Avatar name={name} url={profile!.avatar_url} size={96} />
      </div>
      <input className={field} value={name} onChange={(e) => setName(e.target.value)} placeholder={t("Magaca")} />
      <div className={box}>
        <Row label="Email" value={user!.email} />
      </div>
      <SaveButton onSave={() => updateUsername(name.trim() || profile!.username)} />
    </Shell>
  );
}

function Security() {
  const { t } = useI18n();
  const [pw, setPw] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  async function change() {
    if (pw.length < 8) return setMsg(t("Password-ku waa inuu ahaadaa ugu yaraan 8 xaraf."));
    setBusy(true);
    const { error } = await getBrowserClient().auth.updateUser({ password: pw });
    setBusy(false);
    setMsg(error ? error.message : t("Password-ka waa la beddelay."));
    if (!error) setPw("");
  }
  return (
    <Shell title="Amniga iyo gelitaanka" back="/settings">
      <p className="px-1 text-sm text-[var(--muted)]">{t("Password cusub (haddii aad ku gashay Google ama GitHub, halkan ayaad password ku dari kartaa).")}</p>
      <input className={field} type="password" placeholder={t("Password cusub")} value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" />
      {msg && <p className="text-sm text-[var(--muted)]">{msg}</p>}
      <button className={primary} disabled={busy} onClick={change}>{t("Beddel password")}</button>
    </Shell>
  );
}

function Data() {
  const { t } = useI18n();
  const { user, profile, signOut } = useAuth();
  const router = useRouter();
  const [dlg, setDlg] = useState<"clear" | "delete" | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function exportData() {
    const chats = await loadChatsFull(user!.id);
    const blob = new Blob([JSON.stringify({ profile, chats }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sahan-data.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  async function doClear() {
    setBusy(true);
    await clearChats(user!.id);
    setBusy(false);
    setDlg(null);
    setMsg(t("Taariikhda chat-ka waa la tirtiray."));
  }

  async function doDelete() {
    setBusy(true);
    const res = await fetch("/api/account/delete", { method: "POST" });
    if (!res.ok) {
      const d = await res.json().catch(() => null);
      setBusy(false);
      setDlg(null);
      return setMsg(d?.error ?? t("Account-ka lama tirtirin."));
    }
    await signOut();
    router.replace("/");
    router.refresh();
  }

  return (
    <Shell title="Xakamaynta xogta" back="/settings">
      <div className={box}>
        <Row label="Soo deji xogtayda" onClick={exportData} />
        <Row label="Tirtir taariikhda chat-ka" danger onClick={() => setDlg("clear")} />
        <Row label="Tirtir account-ka" danger onClick={() => setDlg("delete")} />
      </div>
      {msg && <p className="px-1 text-sm text-[var(--muted)]">{msg}</p>}
      {dlg === "clear" && <Confirm title="Tirtir taariikhda?" text="Dhammaan chat-yadaada waa la tirtirayaa. Tan lama celin karo." ok="Tirtir" danger busy={busy} onCancel={() => setDlg(null)} onOk={doClear} />}
      {dlg === "delete" && <Confirm title="Tirtir account-ka?" text="Account-kaaga iyo xogtaada oo dhan waa la tirtirayaa si joogto ah." ok="Tirtir account-ka" danger busy={busy} onCancel={() => setDlg(null)} onOk={doDelete} />}
    </Shell>
  );
}

function About() {
  return (
    <Shell title="Ku saabsan" back="/settings">
      <div className={box}>
        <Row label="Shuruudaha Isticmaalka" href="/terms" />
        <Row label="Qaanuunka Asturnaanta" href="/privacy" />
        <Row label="Sahan Coding (Docs)" href="/code" />
        <Row label="Nuqulka" value="Sahan AI 0.9" />
      </div>
    </Shell>
  );
}

function Index() {
  const { t } = useI18n();
  const { user, profile, updateSettings, signOut } = useAuth();
  const router = useRouter();
  const [out, setOut] = useState(false);
  const [busy, setBusy] = useState(false);
  const p = profile!;
  const accent = p.settings.accent ?? "white";

  return (
    <Shell title="Settings" back="/">
      <Link href="/settings/profile" className="flex flex-col items-center gap-2">
        <Avatar name={p.username} url={p.avatar_url} size={80} />
        <span className="text-base font-semibold">{p.username}</span>
      </Link>

      <div>
        <p className="mb-2 px-1 text-sm text-[var(--muted)]">{t("Sahan AI-gayga")}</p>
        <div className={box}>
          <Row label="Habayn shakhsi" href="/settings/personalization" />
          <Row label="Xusuus" href="/settings/memory" />
          <Row label="Awoodaha" href="/settings/capabilities" />
        </div>
      </div>

      <div>
        <p className="mb-2 px-1 text-sm text-[var(--muted)]">Account</p>
        <div className={box}>
          <Row label="Email" value={user!.email} />
          <Row label="Magaca" value={p.username} href="/settings/profile" />
          <Row label="Qorshaha iyo bixinta" value="Free" href="/plans" />
        </div>
      </div>

      <div className={box}>
        <div className="flex items-center justify-between px-4 py-3.5 text-[15px]">
          <span>{t("Midabka bogga")}</span>
          <Select value={p.settings.theme ?? "dark"} options={[["system", "Nidaamka"], ["dark", "Madow"], ["light", "Cad"]]} onChange={(v) => void updateSettings({ theme: v as Settings["theme"] })} />
        </div>
        <div className="flex items-center justify-between px-4 py-3.5 text-[15px]">
          <span>{t("Qaabka xarfaha")}</span>
          <Select value={p.settings.font ?? "default"} options={[["default", "Caadi"], ["serif", "Serif"], ["mono", "Mono"]]} onChange={(v) => void updateSettings({ font: v as Settings["font"] })} />
        </div>
        <div className="flex items-center justify-between px-4 py-3.5 text-[15px]">
          <span>{t("Midabka (Accent)")}</span>
          <Select value={accent} options={Object.entries(ACCENTS).map(([k, v]) => [k, v.label] as [string, string])} onChange={(v) => void updateSettings({ accent: v })} />
        </div>
        <div className="flex items-center justify-between px-4 py-3.5 text-[15px]">
          <span>{t("Hubaal (Haptic)")}</span>
          <Toggle on={p.settings.haptic !== false} onChange={(v) => void updateSettings({ haptic: v })} />
        </div>
      </div>

      <div className={box}>
        <Row label="Guud" href="/settings/general" />
        <Row label="Amniga iyo gelitaanka" href="/settings/security" />
        <Row label="Xakamaynta xogta" href="/settings/data" />
        <Row label="Ku saabsan" href="/settings/about" />
      </div>

      <div className={box}>
        <Row label="Ka bax (Log out)" danger onClick={() => setOut(true)} />
      </div>

      {out && (
        <Confirm
          title="Ka bax?"
          text="Waxaad u baahan doontaa inaad dib u gasho si aad Sahan AI u isticmaasho."
          ok="Ka bax"
          busy={busy}
          onCancel={() => setOut(false)}
          onOk={async () => {
            setBusy(true);
            await signOut();
            router.replace("/");
            router.refresh();
          }}
        />
      )}
    </Shell>
  );
}

export function SettingsApp({ section }: { section?: string }) {
  const { t } = useI18n();
  const { user, profile, ready } = useAuth();

  if (!ready) return <p className="p-6 text-sm text-[var(--muted)]">{t("Waa la soo rarayaa...")}</p>;
  if (!user || !profile) {
    return (
      <div className="mx-auto max-w-sm p-8 text-center">
        <p className="font-medium">{t("Gal si aad settings u aragto")}</p>
        <Link href="/login" className="mt-4 inline-block rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-[var(--accent-fg)]">
          {t("Gal")}
        </Link>
      </div>
    );
  }

  switch (section) {
    case "personalization": return <Personalization />;
    case "memory": return <Memory />;
    case "capabilities": return <Capabilities />;
    case "general": return <General />;
    case "profile": return <Profile />;
    case "security": return <Security />;
    case "data": return <Data />;
    case "about": return <About />;
    default: return <Index />;
  }
}
