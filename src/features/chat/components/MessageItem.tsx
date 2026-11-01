"use client";

import { useEffect, useState } from "react";
import { useTypewriter } from "../hooks/useTypewriter";
import { PROVIDER_LABEL, type UiMessage } from "../types";
import { favicon } from "../favicon";
import { Ico } from "./Icons";
import { Markdown } from "./Markdown";
import { ThinkingPanel } from "./ThinkingPanel";

function CopyButton({ text }: { text: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      title="Koobi"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setOk(true);
          setTimeout(() => setOk(false), 1500);
        } catch {
          /* clipboard lama heli karo */
        }
      }}
      className="rounded-md p-1.5 hover:bg-white/10 hover:text-[var(--fg)]"
    >
      {ok ? <Ico.Check /> : <Ico.Copy />}
    </button>
  );
}

export function UserItem({
  m,
  canEdit,
  onEdit,
}: {
  m: UiMessage;
  canEdit: boolean;
  onEdit: (id: string, text: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(m.content);

  if (editing) {
    return (
      <div className="ml-auto w-full max-w-[90%] rounded-2xl border border-[var(--border)] bg-[var(--card)] p-3">
        <textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          rows={Math.min(8, Math.max(2, draft.split("\n").length))}
          className="w-full resize-none bg-transparent text-[15px] outline-none"
          autoFocus
        />
        <div className="mt-2 flex justify-end gap-2 text-sm">
          <button onClick={() => setEditing(false)} className="rounded-lg px-3 py-1.5 hover:bg-white/10">
            Jooji
          </button>
          <button
            onClick={() => {
              setEditing(false);
              onEdit(m.id, draft);
            }}
            className="rounded-lg bg-[var(--accent)] px-3 py-1.5 font-medium text-[var(--accent-fg)]"
          >
            Keydi oo dir
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-end">
      <div className="max-w-[88%] whitespace-pre-wrap break-words rounded-2xl bg-white/10 px-4 py-2.5 text-[15px] leading-7">
        {m.content}
      </div>
      <div className="mt-1 flex gap-1 text-[var(--muted)]">
        <CopyButton text={m.content} />
        {canEdit && (
          <button
            title="Wax ka beddel"
            onClick={() => {
              setDraft(m.content);
              setEditing(true);
            }}
            className="rounded-md p-1.5 hover:bg-white/10 hover:text-[var(--fg)]"
          >
            <Ico.Edit />
          </button>
        )}
      </div>
    </div>
  );
}

export function AssistantItem({
  m,
  busy,
  onRetry,
  onTyping,
}: {
  m: UiMessage;
  busy: boolean;
  onRetry: (id: string) => void;
  onTyping?: (t: boolean) => void;
}) {
  const { text, typing } = useTypewriter(m.content);
  useEffect(() => {
    onTyping?.(typing);
    return () => onTyping?.(false);
  }, [typing, onTyping]);
  const thinking = busy && m.content === "";
  const showActions = !busy && !typing && m.content !== "";
  const via = m.providers?.[m.providers.length - 1];

  return (
    <div className="w-full">
      <ThinkingPanel m={m} active={thinking} />
      {m.content !== "" && (
        <div className="break-words text-[15px]">
          <Markdown content={text} />
        </div>
      )}
      {m.sources && m.sources.length > 0 && !busy && (
        <div className="mt-3 flex flex-wrap gap-2">
          {m.sources.slice(0, 6).map((s) => (
            <a
              key={s.url}
              href={s.url}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 rounded-full border border-[var(--border)] px-2.5 py-1 text-xs text-[var(--muted)] hover:text-[var(--fg)]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={favicon(s.title)} alt="" width={14} height={14} className="rounded-sm" />
              <span className="max-w-[10rem] truncate">{s.title}</span>
            </a>
          ))}
        </div>
      )}
      {showActions && (
        <div className="mt-2 flex items-center gap-1 text-[var(--muted)]">
          <CopyButton text={m.content} />
          <button
            title="Dib u day"
            onClick={() => onRetry(m.id)}
            className="rounded-md p-1.5 hover:bg-white/10 hover:text-[var(--fg)]"
          >
            <Ico.Retry />
          </button>
          {via && <span className="ml-2 text-xs">{PROVIDER_LABEL[via] ?? via}</span>}
        </div>
      )}
    </div>
  );
}
