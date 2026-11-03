"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/features/auth/AuthProvider";
import { useI18n } from "@/i18n/I18nProvider";
import { Avatar } from "@/features/auth/components/Avatar";
import type { Project } from "@/features/projects/types";
import { useChat } from "../hooks/useChat";
import { savePending, takePending } from "../pending";
import type { ChatBoot } from "../storage";
import type { Template } from "../templates";
import type { Attachment, ModelChoice } from "../types";
import { ChatInput } from "./ChatInput";
import { Ico } from "./Icons";
import { MessageList } from "./MessageList";
import { Sidebar } from "./Sidebar";
import { Welcome } from "./Welcome";

export function ChatView({ project, boot }: { project?: Project | null; boot?: ChatBoot | null }) {
  const router = useRouter();
  const { t } = useI18n();
  const { user, profile, ready } = useAuth();
  const c = useChat(project ?? null, boot);
  const [model, setModel] = useState<ModelChoice>("auto");
  const [template, setTemplate] = useState<Template | null>(null);
  const [drawer, setDrawer] = useState(false);
  const sentPending = useRef(false);

  useEffect(() => {
    if (window.location.search.includes("menu=1")) {
      setDrawer(true);
      window.history.replaceState(null, "", window.location.pathname);
    }
  }, []);

  // fariintii guest-ka: marka uu galo, si toos ah ayaa loo diraa
  useEffect(() => {
    if (!ready || !user || project || sentPending.current) return;
    const p = takePending();
    if (p) {
      sentPending.current = true;
      c.sendNew(p.text, p.model, p.attachments);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, user, project]);

  function send(text: string, atts: Attachment[]) {
    if (!user) {
      savePending({ text, model, attachments: atts });
      router.push("/login");
      return;
    }
    c.send(text, model, atts);
  }

  const showCards = !project && c.messages.length === 0 && c.chats.length === 0 && (boot ? boot.isNew : c.ready);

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
              <Link href="/?menu=1" className="rounded-md p-2 text-[var(--muted)] hover:bg-white/10" title={t("Dib u noqo")}>
                <Ico.Back />
              </Link>
            ) : (
              <button onClick={() => setDrawer(true)} className="rounded-md p-2 text-[var(--muted)] hover:bg-white/10 md:hidden" title={t("Menu")}>
                <Ico.Panel />
              </button>
            )}
            <span className="truncate text-sm font-semibold tracking-tight">{project ? project.name : "Sahan AI"}</span>
          </div>
          <div className="flex items-center gap-1">
            <button onClick={c.newChat} title={t("Chat cusub")} className="rounded-md p-2 text-[var(--muted)] hover:bg-white/10 md:hidden">
              <Ico.Plus />
            </button>
            {user && profile ? (
              <Link href="/settings" title={t("Settings")}>
                <Avatar name={profile.username} url={profile.avatar_url} size={30} />
              </Link>
            ) : (
              <Link href="/login" className="rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs hover:bg-white/5">
                {t("Gal")}
              </Link>
            )}
          </div>
        </header>

        {c.messages.length === 0 ? (
          <Welcome cards={showCards} name={profile?.username} title={project ? t("Maxaan kaa caawiyaa mashruucan?") : undefined} onPick={setTemplate} />
        ) : (
          <MessageList
            messages={c.messages}
            loading={c.loading || c.watching}
            chatKey={c.activeId}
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
          onSend={send}
          onStop={c.stop}
        />
      </section>
    </div>
  );
}
