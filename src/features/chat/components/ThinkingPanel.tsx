"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useAuth } from "@/features/auth/AuthProvider";
import { useI18n } from "@/i18n/I18nProvider";
import { favicon, hostOf } from "../favicon";
import { fileSteps } from "../file-steps";
import { PROVIDER_LABEL, type UiMessage } from "../types";
import { Ico } from "./Icons";

function Robot() {
  return (
    <svg className="robot" width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden>
      <line x1="16" y1="3" x2="16" y2="8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle className="robot-ant" cx="16" cy="3" r="2" fill="currentColor" />
      <rect x="5" y="8" width="22" height="18" rx="6" stroke="currentColor" strokeWidth="2" />
      <ellipse className="robot-eye" cx="12" cy="17" rx="2" ry="2.6" fill="currentColor" />
      <ellipse className="robot-eye" cx="20" cy="17" rx="2" ry="2.6" fill="currentColor" />
    </svg>
  );
}

type S = "run" | "done" | "fail";
interface StepData {
  label: string;
  state: S;
  extra?: ReactNode;
}

function Step({ label, state, extra }: StepData) {
  return (
    <li className="flex gap-3 pb-2.5 last:pb-0">
      <span className="mt-1 flex h-4 w-4 shrink-0 items-center justify-center">
        {state === "run" && <span className="h-2 w-2 animate-pulse rounded-full bg-[var(--fg)]" />}
        {state === "done" && <Ico.Check />}
        {state === "fail" && <Ico.Close />}
      </span>
      <div className="min-w-0">
        <p className={`text-sm ${state === "run" ? "text-[var(--fg)]" : ""} ${state === "fail" ? "line-through opacity-60" : ""}`}>{label}</p>
        {extra}
      </div>
    </li>
  );
}

// Sida Claude: tallaabo kasta oo la qabanayo (fikir, raadin, akhris, habayn, file) iyo dhammaadkeeda ✓
export function ThinkingPanel({ m, busy, typing, text }: { m: UiMessage; busy: boolean; typing: boolean; text: string }) {
  const { t } = useI18n();
  const { profile } = useAuth();
  const showSteps = profile?.settings.showThinking !== false;
  const working = busy || typing;
  const [open, setOpen] = useState(true);
  const [secs, setSecs] = useState(0);

  useEffect(() => {
    if (!working) return;
    setSecs(0);
    const i = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(i);
  }, [working]);

  useEffect(() => {
    if (!working) setOpen(false);
  }, [working]);

  const providers = m.providers ?? [];
  const searches = m.searches ?? [];
  const sources = m.sources ?? [];
  const reads = m.reads ?? [];
  const started = m.content !== "";
  const files = fileSteps(text);
  const name = (p: string) => PROVIDER_LABEL[p] ?? p;

  const steps: StepData[] = [];
  providers.forEach((p, i) => {
    const last = i === providers.length - 1;
    steps.push({ label: last && working ? `${name(p)}...` : name(p), state: last ? (working ? "run" : "done") : "fail" });
  });
  reads.forEach((n) => steps.push({ label: t("Waa la akhriyay: {name}", { name: n }), state: "done" }));
  const thinkDone = started || searches.length > 0 || !working;
  if (working || m.thinking) {
    steps.push({
      label: t("Waa fikirayaa"),
      state: thinkDone ? "done" : "run",
      extra: m.thinking && !thinkDone ? <p className="mt-1 max-h-20 overflow-y-auto whitespace-pre-wrap text-xs italic text-[var(--muted)]">{m.thinking.slice(-300)}</p> : undefined,
    });
  }
  searches.forEach((q, i) => {
    const done = i < searches.length - 1 || sources.length > 0 || started || !working;
    steps.push({ label: t("Waa la raadinayaa web-ka: {q}", { q }), state: done ? "done" : "run" });
  });
  if (sources.length > 0) {
    steps.push({
      label: t("Waa la akhriyay {n} ilood", { n: sources.length }),
      state: started || !working ? "done" : "run",
      extra: (
        <ul className="mt-1.5 space-y-1">
          {sources.slice(0, 6).map((s) => (
            <li key={s.url}>
              <a href={s.url} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-xs text-[var(--muted)] hover:text-[var(--fg)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={favicon(hostOf(s.url))} alt="" width={14} height={14} className="rounded-sm" />
                <span className="truncate">{s.title}</span>
              </a>
            </li>
          ))}
        </ul>
      ),
    });
  }
  files.forEach((f) =>
    steps.push({
      label: f.done ? t("La sameeyay: {name}", { name: f.name }) : t("Waa la qorayaa: {name}", { name: f.name }),
      state: f.done ? "done" : "run",
    })
  );
  if (started) {
    steps.push({ label: working ? t("Waa la habaynayaa jawaabta") : t("Jawaabta waa la qoray"), state: working ? "run" : "done" });
  }

  if (!working && steps.length === 0) return null;

  const current = [...steps].reverse().find((s) => s.state === "run");
  const doneSecs = Math.max(1, Math.round((m.thinkMs ?? 0) / 1000));
  const header = working ? (current?.label ?? t("Waa fikirayaa")) : t("Shaqada waa dhammaatay · {n}s", { n: doneSecs });

  if (!showSteps) {
    return working ? (
      <div className="mb-3 flex items-center gap-2 text-sm text-[var(--muted)]">
        <Robot /> <span>{header}</span>
      </div>
    ) : null;
  }

  return (
    <div className="mb-3 text-[var(--muted)]">
      <button onClick={() => setOpen((o) => !o)} className="flex items-center gap-2 text-sm hover:text-[var(--fg)]">
        {working ? <Robot /> : <Ico.Check />}
        <span className="truncate">{working ? `${header} ${secs}s` : header}</span>
        <span className={open ? "rotate-180" : ""}>
          <Ico.Chevron />
        </span>
      </button>
      {open && (
        <ul className="mt-2.5 border-l border-[var(--border)] pl-4">
          {steps.map((s, i) => (
            <Step key={i} {...s} />
          ))}
        </ul>
      )}
    </div>
  );
}
