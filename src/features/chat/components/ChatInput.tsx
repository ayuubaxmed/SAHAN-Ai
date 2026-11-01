"use client";

import { useEffect, useRef, useState } from "react";
import { MODEL_OPTIONS, type ModelChoice } from "../types";
import type { Template } from "../templates";
import { useAuth } from "@/features/auth/AuthProvider";
import { Ico } from "./Icons";

interface Props {
  loading: boolean;
  model: ModelChoice;
  template: Template | null;
  onModelChange: (m: ModelChoice) => void;
  onClearTemplate: () => void;
  onSend: (text: string) => void;
  onStop: () => void;
}

export function ChatInput({ loading, model, template, onModelChange, onClearTemplate, onSend, onStop }: Props) {
  const { profile } = useAuth();
  const [value, setValue] = useState("");
  const [menu, setMenu] = useState(false);
  const ref = useRef<HTMLTextAreaElement>(null);
  const canSend = !!value.trim();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 200) + "px";
  }, [value]);

  useEffect(() => {
    if (template) ref.current?.focus();
  }, [template]);

  function submit() {
    if (!canSend || loading) return;
    const text = template ? template.prompt + value.trim() : value;
    if (profile?.settings.haptic !== false) navigator.vibrate?.(8);
    onSend(text);
    setValue("");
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

        <textarea
          ref={ref}
          value={value}
          onChange={(e) => setValue(e.target.value)}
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

        <div className="mt-1 flex items-center justify-between">
          <div className="relative">
            <button
              onClick={() => setMenu((o) => !o)}
              className="flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs text-[var(--muted)] hover:bg-white/10 hover:text-[var(--fg)]"
            >
              {current.label}
              <Ico.Chevron />
            </button>
            {menu && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setMenu(false)} />
                <div className="absolute bottom-full left-0 z-20 mb-2 w-64 rounded-xl border border-[var(--border)] bg-[var(--card)] p-1 shadow-xl">
                  {MODEL_OPTIONS.map((o) => (
                    <button
                      key={o.id}
                      onClick={() => {
                        onModelChange(o.id);
                        setMenu(false);
                      }}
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
              </>
            )}
          </div>

          {loading ? (
            <button onClick={onStop} title="Jooji" className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-fg)]">
              <Ico.Stop />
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
