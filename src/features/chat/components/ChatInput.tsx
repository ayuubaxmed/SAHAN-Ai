"use client";

import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/features/auth/AuthProvider";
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

const FILE_ACCEPT = ".txt,.md,.csv,.json,.js,.jsx,.ts,.tsx,.py,.html,.css,.java,.c,.cpp,.go,.rs,.php,.sql,.xml,.yml,.yaml,.sh,.log,text/*";

export function ChatInput({ loading, model, template, onModelChange, onClearTemplate, onSend, onStop }: Props) {
  const { profile } = useAuth();
  const [value, setValue] = useState("");
  const [menu, setMenu] = useState<null | "model" | "plus">(null);
  const [atts, setAtts] = useState<Attachment[]>([]);
  const [reading, setReading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [recording, setRecording] = useState(false);
  const [secs, setSecs] = useState(0);
  const recRef = useRef<Awaited<ReturnType<typeof startRecording>> | null>(null);

  useEffect(() => {
    if (!recording) return;
    setSecs(0);
    const t = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [recording]);
  const ref = useRef<HTMLTextAreaElement>(null);
  const imgRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const canSend = !reading && (template ? !!value.trim() : !!value.trim() || atts.length > 0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 200) + "px";
  }, [value]);

  useEffect(() => {
    if (template) ref.current?.focus();
  }, [template]);

  async function add(files: File[], kind: "image" | "file") {
    if (!files.length) return;
    setErr(null);
    setReading(true);
    const out: Attachment[] = [];
    for (const f of files) {
      try {
        out.push(kind === "image" ? await readImage(f) : await readFile(f));
      } catch (e) {
        setErr(e instanceof Error ? e.message : "File-ka lama akhrin karo.");
      }
    }
    let imgs = 0;
    const all = [...atts, ...out].filter((a) => a.kind !== "image" || ++imgs <= 4).slice(0, 6);
    if (imgs > 4) setErr("Ugu badnaan 4 sawir.");
    setAtts(all);
    setReading(false);
  }

  async function startRec() {
    setErr(null);
    try {
      recRef.current = await startRecording();
      setRecording(true);
    } catch {
      setErr("Makarafoonka lama furi karo. Ogolow ogolaanshaha browser-ka.");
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
    setReading(true);
    try {
      const blob = await rec.stop();
      const lang = profile?.settings.language === "so" ? "so" : profile?.settings.language === "en" ? "en" : "auto";
      const t = await transcribe(blob, lang);
      if (t) setValue((v) => (v ? `${v} ${t}` : t));
      else setErr("Codka lama maqlin. Isku day mar kale.");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Codka lama beddeli karo.");
    }
    setReading(false);
  }

  function submit() {
    if (!canSend || loading) return;
    const text = template ? template.prompt + value.trim() : value;
    if (profile?.settings.haptic !== false) navigator.vibrate?.(8);
    onSend(text, atts);
    setValue("");
    setAtts([]);
    setErr(null);
    onClearTemplate();
  }

  const current = MODEL_OPTIONS.find((o) => o.id === model)!;

  return (
    <div className="px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2 md:px-6">
      <div className="relative mx-auto w-full max-w-3xl rounded-2xl border border-[var(--border)] bg-[var(--card)] p-2 focus-within:border-white/30">
        {template && (
          <div className="mb-2 flex items-center justify-between rounded-xl border border-[var(--border)] bg-white/5 px-3 py-2">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{template.title}</p>
              <p className="text-xs text-[var(--muted)]">Mawduuc diyaar ah · qor waxa aad rabto</p>
            </div>
            <button onClick={onClearTemplate} className="ml-2 rounded-md p-1.5 text-[var(--muted)] hover:bg-white/10">
              <Ico.Close />
            </button>
          </div>
        )}

        {(atts.length > 0 || reading) && (
          <div className="mb-2 flex gap-2 overflow-x-auto pb-1">
            {atts.map((a, i) => (
              <div key={i} className="relative shrink-0">
                {a.kind === "image" ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={a.thumb} alt={a.name} className="h-14 w-14 rounded-xl border border-[var(--border)] object-cover" />
                ) : (
                  <div className="flex h-14 max-w-[9rem] flex-col justify-center rounded-xl border border-[var(--border)] px-3">
                    <span className="truncate text-xs font-medium">{a.name}</span>
                    <span className="text-[10px] text-[var(--muted)]">{formatSize(a.size)}</span>
                  </div>
                )}
                <button
                  onClick={() => setAtts((p) => p.filter((_, j) => j !== i))}
                  className="absolute -right-1.5 -top-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)] p-0.5"
                >
                  <Ico.Close />
                </button>
              </div>
            ))}
            {reading && <div className="flex h-14 items-center px-3 text-xs text-[var(--muted)]">Waa la akhriyayaa...</div>}
          </div>
        )}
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
          placeholder={template ? "Qor waxa aad rabto..." : "Qor fariin..."}
          className="block max-h-[200px] w-full resize-none bg-transparent px-2 py-1.5 text-[15px] outline-none placeholder:text-[var(--muted)]"
        />

        <input ref={imgRef} type="file" accept="image/*" multiple hidden onChange={(e) => { void add(Array.from(e.target.files ?? []), "image"); e.target.value = ""; }} />
        <input ref={fileRef} type="file" accept={FILE_ACCEPT} multiple hidden onChange={(e) => { void add(Array.from(e.target.files ?? []), "file"); e.target.value = ""; }} />

        <div className="mt-1 flex items-center justify-between">
          <div className="relative flex items-center gap-1">
            <button onClick={() => setMenu(menu === "plus" ? null : "plus")} title="Ku dar" className="rounded-lg p-2 text-[var(--muted)] hover:bg-white/10 hover:text-[var(--fg)]">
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
                  <Ico.Pic /> Sawir
                </button>
                <button onClick={() => { setMenu(null); fileRef.current?.click(); }} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm hover:bg-white/10">
                  <Ico.Folder /> File
                </button>
              </div>
            )}
            {menu === "model" && (
              <div className="absolute bottom-full left-8 z-20 mb-2 w-64 rounded-xl border border-[var(--border)] bg-[var(--card)] p-1 shadow-xl">
                {MODEL_OPTIONS.map((o) => (
                  <button
                    key={o.id}
                    onClick={() => { onModelChange(o.id); setMenu(null); }}
                    className="flex w-full items-start justify-between rounded-lg px-3 py-2 text-left hover:bg-white/10"
                  >
                    <span>
                      <span className="block text-sm">{o.label}</span>
                      <span className="block text-xs text-[var(--muted)]">{o.hint}</span>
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
              <button onClick={cancelRec} title="Jooji" className="rounded-full p-2 text-[var(--muted)] hover:bg-white/10">
                <Ico.Close />
              </button>
              <button onClick={finishRec} title="Dhammee" className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-fg)]">
                <Ico.Check />
              </button>
            </div>
          ) : loading ? (
            <button onClick={onStop} title="Jooji" className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-fg)]">
              <Ico.Stop />
            </button>
          ) : !canSend && !template ? (
            <button onClick={startRec} title="Ku hadal" className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-fg)]">
              <Ico.Mic />
            </button>
          ) : (
            <button
              onClick={submit}
              disabled={!canSend}
              title="Dir"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-fg)] disabled:opacity-30"
            >
              <Ico.Send />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
