"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/features/auth/AuthProvider";
import { Avatar } from "@/features/auth/components/Avatar";
import type { Project } from "@/features/projects/types";
import type { Template } from "../templates";
import { useChat } from "../hooks/useChat";
import type { ModelChoice } from "../types";
import { ChatInput } from "./ChatInput";
import { Ico } from "./Icons";
import { MessageList } from "./MessageList";
import { Sidebar } from "./Sidebar";
import { Welcome } from "./Welcome";
import { VerifyGate } from "@/features/auth/components/VerifyGate";

export function ChatView({ project }: { project?: Project | null }) {
  const { user, profile, needsVerify } = useAuth();
  const [loginAsk, setLoginAsk] = useState(false);
  const c = useChat(project ?? null);
  const [model, setModel] = useState<ModelChoice>("auto");
  const [template, setTemplate] = useState<Template | null>(null);
  const [drawer, setDrawer] = useState(false);

  useEffect(() => {
    if (window.location.search.includes("menu=1")) {
      setDrawer(true);
      window.history.replaceState(null, "", window.location.pathname);
    }
  }, []);

  const showCards = !project && c.ready && c.chats.length === 0 && c.messages.length === 0;

  const sidebar = (onClose?: () => void) => (
    <Sidebar chats={c.chats} activeId={c.activeId} onNew={c.newChat} onOpen={c.openChat} onDelete={c.deleteChat} onClose={onClose} />
  );

  return (
    <div className="flex h-dvh">
      <aside className="hidden w-72 shrink-0 border-r border-[var(--border)] md:block">{sidebar()}</aside>

      {drawer && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setDrawer(false)} />
          <div className="absolute left-0 top-0 h-full w-72 max-w-[85%] border-r border-[var(--border)] bg-[var(--bg)]">
            {sidebar(() => setDrawer(false))}
          </div>
        </div>
      )}

      <section className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-12 shrink-0 items-center justify-between px-3 pt-[env(safe-area-inset-top)] md:px-4">
          <div className="flex min-w-0 items-center gap-1">
            {project ? (
              <Link href="/?menu=1" className="rounded-md p-2 text-[var(--muted)] hover:bg-white/10" title="Dib u noqo">
                <Ico.Back />
              </Link>
            ) : (
              <button onClick={() => setDrawer(true)} className="rounded-md p-2 text-[var(--muted)] hover:bg-white/10 md:hidden" title="Menu">
                <Ico.Panel />
              </button>
            )}
            <span className="truncate text-sm font-semibold tracking-tight">{project ? project.name : "Sahan AI"}</span>
          </div>
          <div className="flex items-center gap-1">
            <button onClick={c.newChat} title="Chat cusub" className="rounded-md p-2 text-[var(--muted)] hover:bg-white/10 md:hidden">
              <Ico.Plus />
            </button>
            {user && profile ? (
              <Link href="/settings" title="Settings">
                <Avatar name={profile.username} url={profile.avatar_url} size={30} />
              </Link>
            ) : (
              <Link href="/login" className="rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs hover:bg-white/5">
                Gal
              </Link>
            )}
          </div>
        </header>

        {c.messages.length === 0 ? (
          <Welcome cards={showCards} title={project ? "Maxaan kaa caawiyaa mashruucan?" : undefined} onPick={setTemplate} />
        ) : (
          <MessageList
            messages={c.messages}
            loading={c.loading}
            onRetry={(id) => c.retry(id, model)}
            onEdit={(id, text) => c.edit(id, text, model)}
          />
        )}

        <ChatInput
          loading={c.loading}
          model={model}
          template={template}
          onModelChange={setModel}
          onClearTemplate={() => setTemplate(null)}
          onSend={(text, atts) => (user ? c.send(text, model, atts) : setLoginAsk(true))}
          onStop={c.stop}
        />
        <p className="px-4 pb-2 text-center text-[11px] text-[var(--muted)]">
          Sahan AI wuu khaldami karaa.{" "}
          <Link href="/terms" className="underline underline-offset-2">Shuruudaha</Link> ·{" "}
          <Link href="/privacy" className="underline underline-offset-2">Asturnaanta</Link>
        </p>
      </section>

      {needsVerify && <VerifyGate />}

      {loginAsk && !user && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-6" onClick={() => setLoginAsk(false)}>
          <div className="w-full max-w-xs rounded-3xl border border-[var(--border)] bg-[var(--card)] p-5" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-semibold">Gal si aad u sii wadato</h2>
            <p className="mt-2 text-sm text-[var(--muted)]">Waxaad u baahan tahay account si aad Sahan AI ula hadasho.</p>
            <Link href="/login" className="mt-5 flex h-11 items-center justify-center rounded-full bg-[var(--accent)] text-sm font-medium text-[var(--accent-fg)]">Gal</Link>
            <Link href="/signup" className="mt-2 flex h-11 items-center justify-center rounded-full border border-[var(--border)] text-sm font-medium">Is diiwaangeli</Link>
            <button onClick={() => setLoginAsk(false)} className="mt-2 h-10 w-full text-sm text-[var(--muted)]">Jooji</button>
          </div>
        </div>
      )}
    </div>
  );
}
