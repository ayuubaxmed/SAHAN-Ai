"use client";

import { useEffect, useState } from "react";
import { useTypewriter } from "../hooks/useTypewriter";
import { formatSize } from "../attachments";
import { speakText, stopSpeaking } from "../voice";
import { PROVIDER_LABEL, type Attachment, type UiMessage } from "../types";
import { favicon, hostOf } from "../favicon";
import { useI18n } from "@/i18n/I18nProvider";
import { Ico } from "./Icons";
import { Markdown } from "./Markdown";
import { ThinkingPanel } from "./ThinkingPanel";

function CopyButton({ text }: { text: string }) {
  const { t } = useI18n();
  const [ok, setOk] = useState(false);
  return (
    <button
      title={t("Koobi")}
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

function Attachments({ items }: { items: Attachment[] }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <>
      <div className="flex max-w-[88%] flex-wrap justify-end gap-2">
        {items.map((a, i) =>
          a.kind === "image" ? (
            <button key={i} onClick={() => setOpen(a.full ?? a.thumb)} className="overflow-hidden rounded-xl border border-[var(--border)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={a.thumb} alt={a.name} className="h-28 w-28 object-cover" />
            </button>
          ) : (
            <div key={i} className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm">
              <span className="max-w-[10rem] truncate">{a.name}</span>
              <span className="text-xs text-[var(--muted)]">{formatSize(a.size)}</span>
            </div>
          )
        )}
      </div>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4" onClick={() => setOpen(null)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={open} alt="" className="max-h-[90vh] max-w-[95vw] rounded-lg object-contain" />
        </div>
      )}
    </>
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
  const { t } = useI18n();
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
            {t("Jooji")}
          </button>
          <button
            onClick={() => {
              setEditing(false);
              onEdit(m.id, draft);
            }}
            className="rounded-lg bg-[var(--accent)] px-3 py-1.5 font-medium text-[var(--accent-fg)]"
          >
            {t("Keydi oo dir")}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-end gap-1.5">
      {m.attachments && m.attachments.length > 0 && <Attachments items={m.attachments} />}
      {m.content && (
        <div className="max-w-[88%] whitespace-pre-wrap break-words rounded-2xl bg-white/10 px-4 py-2.5 text-[15px] leading-7">
          {m.content}
        </div>
      )}
      <div className="mt-1 flex gap-1 text-[var(--muted)]">
        <CopyButton text={m.content} />
        {canEdit && (
          <button
            title={t("Wax ka beddel")}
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
  const [speaking, setSpeaking] = useState(false);
  const [speakErr, setSpeakErr] = useState<string | null>(null);
  const { t } = useI18n();
  useEffect(() => {
    onTyping?.(typing);
    return () => onTyping?.(false);
  }, [typing, onTyping]);
  const showActions = !busy && !typing && m.content !== "";
  const via = m.providers?.[m.providers.length - 1];

  return (
    <div className="w-full">
      <ThinkingPanel m={m} busy={busy} typing={typing} text={text} />
      {m.content !== "" && (
        <div className="break-words text-[15px]">
          <Markdown content={text} />
        </div>
      )}
      {m.sources && m.sources.length > 0 && !busy && !typing && (
        <div className="mt-4">
          <p className="mb-2 text-xs text-[var(--muted)]">{t("Ilaha")}</p>
          <div className="flex flex-wrap gap-2">
            {m.sources.slice(0, 8).map((s) => (
              <a
                key={s.url}
                href={s.url}
                target="_blank"
                rel="noreferrer"
                title={s.title}
                className="flex items-center gap-1.5 rounded-full border border-[var(--border)] px-2.5 py-1 text-xs text-[var(--muted)] hover:text-[var(--fg)]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={favicon(hostOf(s.url))} alt="" width={14} height={14} className="rounded-sm" />
                <span className="max-w-[10rem] truncate">{hostOf(s.url)}</span>
              </a>
            ))}
          </div>
        </div>
      )}
      {m.partial && !busy && !typing && (
        <p className="mt-2 text-xs text-[var(--muted)]">
          {t("Jawaabtu way go'day.")}{" "}
          <button onClick={() => onRetry(m.id)} className="underline underline-offset-2">{t("Dib u day")}</button>
        </p>
      )}
      {showActions && (
        <div className="mt-2 flex items-center gap-1 text-[var(--muted)]">
          <CopyButton text={m.content} />
          <button
            title={t("Dib u day")}
            onClick={() => onRetry(m.id)}
            className="rounded-md p-1.5 hover:bg-white/10 hover:text-[var(--fg)]"
          >
            <Ico.Retry />
          </button>
          <button
            title={speaking ? t("Jooji codka") : t("Dhegayso")}
            onClick={async () => {
              if (speaking) {
                stopSpeaking();
                setSpeaking(false);
                return;
              }
              setSpeakErr(null);
              setSpeaking(true);
              try {
                await speakText(m.content);
              } catch (e) {
                setSpeakErr(e instanceof Error ? e.message : t("Codka lama ciyaari karo."));
              } finally {
                setSpeaking(false);
              }
            }}
            className={`rounded-md p-1.5 hover:bg-white/10 hover:text-[var(--fg)] ${speaking ? "text-[var(--fg)]" : ""}`}
          >
            <Ico.Speaker />
          </button>
          {speakErr && <span className="ml-1 text-xs text-red-400">{speakErr}</span>}
          {via && <span className="ml-2 text-xs">{PROVIDER_LABEL[via] ?? via}</span>}
        </div>
      )}
    </div>
  );
}
