"use client";

import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/features/auth/AuthProvider";
import { useI18n } from "@/i18n/I18nProvider";
import { formatSize, readFile, readImage } from "../attachments";
import type { Template } from "../templates";
import { MODEL_OPTIONS, type Attachment, type ModelChoice } from "../types";
import { startRecording, transcribe } from "../voice";
import { Ico } from "./Icons";

interface Props {
  loading: boolean;
  model: ModelChoice;
  template: Template | null;
  onModelChange: (m: ModelChoice) => void;
  onClearTemplate: () => void;
  onSend: (text: string, attachments: Attachment[]) => void;
  onStop: () => void;
}

type Stage = "reading" | "checking" | "ready" | "error";
interface Item {
  id: string;
  name: string;
  size: number;
  kind: "image" | "file";
  stage: Stage;
  progress: number;
  att?: Attachment;
  err?: string;
}

const FILE_ACCEPT = ".txt,.md,.csv,.json,.js,.jsx,.ts,.tsx,.py,.html,.css,.java,.c,.cpp,.go,.rs,.php,.sql,.xml,.yml,.yaml,.sh,.log,text/*";
const rid = () => Math.random().toString(36).slice(2);

export function ChatInput({ loading, model, template, onModelChange, onClearTemplate, onSend, onStop }: Props) {
  const { t } = useI18n();
  const { profile } = useAuth();
  const [value, setValue] = useState("");
  const [menu, setMenu] = useState<null | "model" | "plus">(null);
  const [items, setItems] = useState<Item[]>([]);
  const [busyVoice, setBusyVoice] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [recording, setRecording] = useState(false);
  const [secs, setSecs] = useState(0);
  const recRef = useRef<Awaited<ReturnType<typeof startRecording>> | null>(null);
  const ref = useRef<HTMLTextAreaElement>(null);
  const imgRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const processing = items.some((i) => i.stage === "reading" || i.stage === "checking") || busyVoice;
  const ready = items.filter((i) => i.stage === "ready" && i.att).map((i) => i.att as Attachment);
  const canSend = !processing && (template ? !!value.trim() : !!value.trim() || ready.length > 0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 200) + "px";
  }, [value]);

  useEffect(() => {
    if (template) ref.current?.focus();
  }, [template]);

  useEffect(() => {
    if (!recording) return;
    setSecs(0);
    const i = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(i);
  }, [recording]);

  const upd = (id: string, patch: Partial<Item>) => setItems((p) => p.map((i) => (i.id === id ? { ...i, ...patch } : i)));
  const errText = (e: unknown) => {
    const c = e instanceof Error ? e.message : "";
    if (c === "img") return t("Sawirkan lama akhrin karo. Isku day JPG ama PNG.");
    if (c === "type") return t("Nooca file-kan weli lama taageero (PDF iyo Word dhawaan).");
    if (c === "big") return t("File-ku aad buu u weyn yahay (ugu badnaan 400 KB).");
    return c && c.length > 8 ? c : t("File-ka lama akhrin karo.");
  };

  // 1) client-ka ayaa akhriya (cabbirka ayaa go'aamiya waqtiga), 2) server-ku wuu hubiyaa, 3) diyaar
  async function add(files: File[], kind: "image" | "file") {
    if (!files.length) return;
    setErr(null);
    const current = items.filter((i) => i.kind === "image").length;
    let accepted = files;
    if (kind === "image" && current + files.length > 4) {
      accepted = files.slice(0, Math.max(0, 4 - current));
      setErr(t("Ugu badnaan 4 sawir."));
    }
    const fresh: Item[] = accepted.map((f) => ({ id: rid(), name: f.name, size: f.size, kind, stage: "reading", progress: 0 }));
    setItems((p) => [...p, ...fresh].slice(0, 6));

    await Promise.all(
      fresh.map(async (it, i) => {
        try {
          const onP = (p: number) => upd(it.id, { progress: p });
          const att = kind === "image" ? await readImage(accepted[i], onP) : await readFile(accepted[i], onP);
          upd(it.id, { stage: "checking", progress: 100, att });
          const size = att.kind === "image" ? (att.full ?? att.thumb).length : att.size;
          const res = await fetch("/api/attachments/check", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ items: [{ kind, name: it.name, size }] }),
          });
          const d = await res.json().catch(() => null);
          if (!res.ok || !d?.ok) throw new Error(d?.error ?? "check");
          upd(it.id, { stage: "ready" });
        } catch (e) {
          upd(it.id, { stage: "error", err: errText(e) });
        }
      })
    );
  }

  async function startRec() {
    setErr(null);
    try {
      recRef.current = await startRecording();
      setRecording(true);
    } catch {
      setErr(t("Makarafoonka lama furi karo. Ogolow ogolaanshaha browser-ka."));
    }
  }

  function cancelRec() {
    recRef.current?.cancel();
    recRef.current = null;
    setRecording(false);
  }

  async function finishRec() {
    const rec = recRef.current;
    if (!rec) return;
    recRef.current = null;
    setRecording(false);
    setBusyVoice(true);
    try {
      const blob = await rec.stop();
      const lang = profile?.settings.language === "so" ? "so" : profile?.settings.language === "en" ? "en" : "auto";
      const text = await transcribe(blob, lang);
      if (text) setValue((v) => (v ? `${v} ${text}` : text));
      else setErr(t("Codka lama maqlin. Isku day mar kale."));
    } catch (e) {
      setErr(e instanceof Error && e.message ? e.message : t("Codka lama beddeli karo."));
    }
    setBusyVoice(false);
  }

  function submit() {
    if (!canSend || loading) return;
    const text = template ? t(template.prompt) + value.trim() : value;
    if (profile?.settings.haptic !== false) navigator.vibrate?.(8);
    onSend(text, ready);
    setValue("");
    setItems([]);
    setErr(null);
    onClearTemplate();
  }

  const current = MODEL_OPTIONS.find((o) => o.id === model)!;
  const roundBtn = "flex h-9 w-9 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-fg)]";

  return (
    <div className="px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2 md:px-6">
      <div className="relative mx-auto w-full max-w-3xl rounded-2xl border border-[var(--border)] bg-[var(--card)] p-2 focus-within:border-white/30">
        {template && (
          <div className="mb-2 flex items-center justify-between rounded-xl border border-[var(--border)] bg-white/5 px-3 py-2">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{t(template.title)}</p>
              <p className="text-xs text-[var(--muted)]">{t("Mawduuc diyaar ah · qor waxa aad rabto")}</p>
            </div>
            <button onClick={onClearTemplate} className="ml-2 rounded-md p-1.5 text-[var(--muted)] hover:bg-white/10">
              <Ico.Close />
            </button>
          </div>
        )}

        {items.length > 0 && (
          <div className="mb-2 flex gap-2 overflow-x-auto pb-1">
            {items.map((it) => (
              <div key={it.id} className="relative shrink-0">
                <div className={`relative flex h-14 w-14 items-center justify-center overflow-hidden rounded-xl border ${it.stage === "error" ? "border-red-500/60" : "border-[var(--border)]"} ${it.kind === "file" ? "w-auto min-w-[6rem] max-w-[9rem] px-3" : ""}`}>
                  {it.att?.kind === "image" && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={it.att.thumb} alt={it.name} className={`h-full w-full object-cover ${it.stage === "ready" ? "" : "opacity-40"}`} />
                  )}
                  {it.kind === "file" && (
                    <div className={`flex flex-col justify-center ${it.stage === "ready" ? "" : "opacity-50"}`}>
                      <span className="truncate text-xs font-medium">{it.name}</span>
                      <span className="text-[10px] text-[var(--muted)]">{formatSize(it.size)}</span>
                    </div>
                  )}
                  {(it.stage === "reading" || it.stage === "checking") && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-0.5 bg-black/40 text-[10px] text-white">
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                      <span>{it.stage === "reading" ? `${it.progress}%` : "..."}</span>
                    </div>
                  )}
                  {it.stage === "ready" && it.kind === "image" && (
                    <span className="absolute bottom-0.5 right-0.5 rounded-full bg-green-500 p-0.5 text-black">
                      <Ico.Check />
                    </span>
                  )}
                </div>
                {it.stage === "error" && <p className="mt-0.5 max-w-[9rem] text-[10px] leading-3 text-red-400">{it.err}</p>}
                {(it.stage === "reading" || it.stage === "checking") && (
                  <p className="mt-0.5 text-[10px] text-[var(--muted)]">{it.stage === "reading" ? t("Waa la akhriyayaa...") : t("Waa la hubinayaa...")}</p>
                )}
                <button onClick={() => setItems((p) => p.filter((x) => x.id !== it.id))} className="absolute -right-1.5 -top-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)] p-0.5">
                  <Ico.Close />
                </button>
              </div>
            ))}
          </div>
        )}
        {busyVoice && <p className="mb-1 px-1 text-xs text-[var(--muted)]">{t("Waa la akhriyayaa...")}</p>}
        {err && <p className="mb-1 px-1 text-xs text-red-400">{err}</p>}

        <textarea
          ref={ref}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onPaste={(e) => {
            const imgs = Array.from(e.clipboardData.files).filter((f) => f.type.startsWith("image/"));
            if (imgs.length) {
              e.preventDefault();
              void add(imgs, "image");
            }
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && window.matchMedia("(pointer: fine)").matches) {
              e.preventDefault();
              submit();
            }
          }}
          rows={1}
          placeholder={template ? t("Qor waxa aad rabto...") : t("Qor fariin...")}
          className="block max-h-[200px] w-full resize-none bg-transparent px-2 py-1.5 text-[15px] outline-none placeholder:text-[var(--muted)]"
        />

        <input ref={imgRef} type="file" accept="image/*" multiple hidden onChange={(e) => { void add(Array.from(e.target.files ?? []), "image"); e.target.value = ""; }} />
        <input ref={fileRef} type="file" accept={FILE_ACCEPT} multiple hidden onChange={(e) => { void add(Array.from(e.target.files ?? []), "file"); e.target.value = ""; }} />

        <div className="mt-1 flex items-center justify-between">
          <div className="relative flex items-center gap-1">
            <button onClick={() => setMenu(menu === "plus" ? null : "plus")} title={t("Ku dar")} className="rounded-lg p-2 text-[var(--muted)] hover:bg-white/10 hover:text-[var(--fg)]">
              <Ico.Plus />
            </button>
            <button onClick={() => setMenu(menu === "model" ? null : "model")} className="flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs text-[var(--muted)] hover:bg-white/10 hover:text-[var(--fg)]">
              {current.label}
              <Ico.Chevron />
            </button>

            {menu && <div className="fixed inset-0 z-10" onClick={() => setMenu(null)} />}
            {menu === "plus" && (
              <div className="absolute bottom-full left-0 z-20 mb-2 w-52 rounded-xl border border-[var(--border)] bg-[var(--card)] p-1 shadow-xl">
                <button onClick={() => { setMenu(null); imgRef.current?.click(); }} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm hover:bg-white/10">
                  <Ico.Pic /> {t("Sawir")}
                </button>
                <button onClick={() => { setMenu(null); fileRef.current?.click(); }} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm hover:bg-white/10">
                  <Ico.Folder /> {t("File")}
                </button>
              </div>
            )}
            {menu === "model" && (
              <div className="absolute bottom-full left-8 z-20 mb-2 w-64 rounded-xl border border-[var(--border)] bg-[var(--card)] p-1 shadow-xl">
                {MODEL_OPTIONS.map((o) => (
                  <button key={o.id} onClick={() => { onModelChange(o.id); setMenu(null); }} className="flex w-full items-start justify-between rounded-lg px-3 py-2 text-left hover:bg-white/10">
                    <span>
                      <span className="block text-sm">{o.label}</span>
                      <span className="block text-xs text-[var(--muted)]">{t(o.hint)}</span>
                    </span>
                    {o.id === model && <Ico.Check />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {recording ? (
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1.5 text-xs text-red-400">
                <span className="h-2 w-2 animate-pulse rounded-full bg-red-500" />
                {Math.floor(secs / 60)}:{String(secs % 60).padStart(2, "0")}
              </span>
              <button onClick={cancelRec} title={t("Jooji")} className="rounded-full p-2 text-[var(--muted)] hover:bg-white/10">
                <Ico.Close />
              </button>
              <button onClick={finishRec} title={t("Dhammee")} className={roundBtn}>
                <Ico.Check />
              </button>
            </div>
          ) : loading ? (
            <button onClick={onStop} title={t("Jooji")} className={roundBtn}>
              <Ico.Stop />
            </button>
          ) : !canSend && !template && items.length === 0 ? (
            <button onClick={startRec} title={t("Ku hadal")} className={roundBtn}>
              <Ico.Mic />
            </button>
          ) : (
            <button onClick={submit} disabled={!canSend} title={t("Dir")} className={`${roundBtn} disabled:opacity-30`}>
              <Ico.Send />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
