"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/features/auth/AuthProvider";
import { favicon } from "../favicon";
import { PROVIDER_LABEL, type UiMessage } from "../types";
import { Ico } from "./Icons";

function Robot() {
  return (
    <svg className="robot" width="28" height="28" viewBox="0 0 32 32" fill="none" aria-hidden>
      <line x1="16" y1="3" x2="16" y2="8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle className="robot-ant" cx="16" cy="3" r="2" fill="currentColor" />
      <rect x="5" y="8" width="22" height="18" rx="6" stroke="currentColor" strokeWidth="2" />
      <ellipse className="robot-eye" cx="12" cy="17" rx="2" ry="2.6" fill="currentColor" />
      <ellipse className="robot-eye" cx="20" cy="17" rx="2" ry="2.6" fill="currentColor" />
    </svg>
  );
}

type State = "run" | "done" | "fail";

function Step({ label, state }: { label: string; state: State }) {
  return (
    <li className="flex items-center gap-2">
      <span className="flex h-4 w-4 items-center justify-center">
        {state === "run" && (
          <span className="h-3 w-3 animate-spin rounded-full border-2 border-white/20 border-t-white/80" />
        )}
        {state === "done" && <Ico.Check />}
        {state === "fail" && <Ico.Close />}
      </span>
      <span className={state === "fail" ? "line-through opacity-60" : ""}>{label}</span>
    </li>
  );
}

export function ThinkingPanel({ m, active }: { m: UiMessage; active: boolean }) {
  const { profile } = useAuth();
  const show = profile?.settings.showThinking !== false;
  const [open, setOpen] = useState(true);
  const [secs, setSecs] = useState(0);

  useEffect(() => {
    if (!active) return;
    setSecs(0);
    const t = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [active]);

  useEffect(() => {
    if (!active) setOpen(false);
  }, [active]);

  const providers = m.providers ?? [];
  if (!show) {
    return active ? (
      <div className="mb-3 flex items-center gap-2 text-sm text-[var(--muted)]">
        <Robot /> <span>Waa fikirayaa... {secs}s</span>
      </div>
    ) : null;
  }
  if (!active && providers.length === 0) return null;

  const name = (p: string) => PROVIDER_LABEL[p] ?? p;
  const last = providers.length - 1;
  const doneSecs = Math.max(1, Math.round((m.thinkMs ?? 0) / 1000));

  return (
    <div className="mb-3 text-sm text-[var(--muted)]">
      <button onClick={() => setOpen((o) => !o)} className="flex items-center gap-2 hover:text-[var(--fg)]">
        {active ? <Robot /> : <Ico.Check />}
        <span>{active ? ((m.searches?.length ?? 0) > 0 ? `Waa la raadinayaa web-ka... ${secs}s` : `Waa fikirayaa... ${secs}s`) : `Fikirka waa dhammaaday · ${doneSecs}s`}</span>
        <span className={open ? "rotate-180" : ""}>
          <Ico.Chevron />
        </span>
      </button>

      {open && (
        <div className="mt-2 border-l border-[var(--border)] pl-4">
          <ul className="space-y-1.5">
            {(m.reads ?? []).map((n, i) => (
              <Step key={`r${i}`} label={`Waa la akhriyay: ${n}`} state="done" />
            ))}
            {providers.length === 0 && <Step label="Model-ka waa la helayaa" state="run" />}
            {providers.map((p, i) => (
              <Step
                key={i}
                label={
                  i < last
                    ? `${name(p)} ma shaqayn, mid kale ayaa la tijaabinayaa`
                    : active
                      ? `${name(p)} ayaa la sugayaa`
                      : `${name(p)} ayaa jawaabay`
                }
                state={i < last ? "fail" : active ? "run" : "done"}
              />
            ))}
          </ul>
          {(m.searches ?? []).map((q, i) => (
            <Step key={`q${i}`} label={`Raadinta web-ka: ${q}`} state={active ? "run" : "done"} />
          ))}
          {m.sources && m.sources.length > 0 && (
            <ul className="mt-2 space-y-1.5">
              {m.sources.slice(0, 8).map((s) => (
                <li key={s.url}>
                  <a href={s.url} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-xs hover:text-[var(--fg)]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={favicon(s.title)} alt="" width={14} height={14} className="rounded-sm" />
                    <span className="truncate">{s.title}</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
          {m.thinking && (
            <p className="mt-2 max-h-24 overflow-y-auto whitespace-pre-wrap text-xs italic opacity-80">
              {m.thinking.slice(-400)}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
