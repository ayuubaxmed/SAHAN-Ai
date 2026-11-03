"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "@/features/auth/AuthProvider";
import type { Project } from "@/features/projects/types";
import { loadChats, loadMessages, removeChat, renameChat, strip, type ChatBoot, type ChatRecord } from "../storage";
import type { Attachment, ModelChoice, UiMessage } from "../types";

const uid = () => Math.random().toString(36).slice(2) + Date.now().toString(36);

function toApi(m: UiMessage) {
  const atts = m.attachments ?? [];
  const files = atts.filter((a): a is Extract<Attachment, { kind: "file" }> => a.kind === "file");
  const imgs = atts
    .filter((a): a is Extract<Attachment, { kind: "image" }> => a.kind === "image")
    .map((a) => a.full ?? a.thumb);
  let content = m.content;
  for (const f of files) content += `\n\n[File: ${f.name}]\n${f.text}`;
  if (!content.trim() && imgs.length) content = "Sharax sawirka.";
  return { role: m.role, content, ...(imgs.length ? { images: imgs } : {}) };
}

// chat-ka ugu dambeeyay ayaa la xasuustaa: server-ku wuxuu ka akhriyaa cookie-gan
function setLastCookie(id: string | null) {
  document.cookie = id ? `sahan_last=${id}; path=/; max-age=2592000; samesite=lax` : "sahan_last=; path=/; max-age=0";
}

function stopRemote(assistantId: string | null, mode: "stop" | "supersede") {
  if (!assistantId) return;
  void fetch("/api/chat/stop", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ assistantId, mode }),
  }).catch(() => {});
}

interface StreamEv {
  t: "provider" | "thinking" | "text" | "error" | "search" | "source";
  v?: string;
  name?: string;
  title?: string;
  url?: string;
}

export function useChat(project: Project | null, boot?: ChatBoot | null) {
  const { user, profile, ready: authReady } = useAuth();
  const userId = user?.id ?? null;
  const seeded = !!boot;

  const [messages, setMessages] = useState<UiMessage[]>(boot?.active?.messages ?? []);
  const [loading, setLoading] = useState(false);
  const [watching, setWatching] = useState(false);
  const [chats, setChats] = useState<ChatRecord[]>(boot?.chats ?? []);
  const [loaded, setLoaded] = useState(seeded);
  const [activeId, setActiveId] = useState(() => boot?.active?.id ?? uid());

  const abortRef = useRef<AbortController | null>(null);
  const currentAssistant = useRef<string | null>(null);
  const runId = useRef(0);
  const titling = useRef(new Set<string>());
  const skipFirstLoad = useRef(seeded);
  const chatsRef = useRef(chats);
  chatsRef.current = chats;
  const activeRef = useRef(activeId);
  activeRef.current = activeId;
  const ctx = useRef({ profile, project, userId });
  ctx.current = { profile, project, userId };

  useEffect(() => {
    if (!authReady) return;
    if (skipFirstLoad.current) {
      skipFirstLoad.current = false;
      return;
    }
    let alive = true;
    setLoaded(false);
    loadChats(userId).then((list) => {
      if (!alive) return;
      setChats(list);
      setLoaded(true);
    });
    return () => {
      alive = false;
    };
  }, [authReady, userId]);

  // liiska chat-yada (server-ku wuu keydiyaa fariimaha; halkan liiska kaliya ayaa la cusboonaysiiyaa)
  useEffect(() => {
    if (!loaded || loading || messages.length === 0) return;
    const ex = chatsRef.current.find((c) => c.id === activeId);
    if (ex && ex.messages === messages) return;
    const rec: ChatRecord = { id: activeId, title: ex?.title ?? "", updatedAt: Date.now(), messages, projectId: ctx.current.project?.id ?? null };
    setChats((prev) => [rec, ...prev.filter((c) => c.id !== activeId)]);
    if (!ctx.current.project) setLastCookie(activeId);
  }, [messages, loading, activeId, loaded]);

  // jawaab server-ka ku socota (app-ka la xidhay ka dibna la soo laabtay): si nidaamsan ayaa loo daawadaa
  useEffect(() => {
    const last = messages[messages.length - 1];
    if (loading || !userId || !last || last.role !== "assistant" || !last.partial) {
      setWatching(false);
      return;
    }
    if (Date.now() - (last.jobAt ?? 0) > 45_000) {
      setWatching(false);
      return;
    }
    setWatching(true);
    const id = activeId;
    let alive = true;
    let stamp = last.jobAt ?? 0;
    let changed = Date.now();
    const t = setInterval(async () => {
      const msgs = await loadMessages(id);
      if (!alive || !msgs.length) return;
      const l = msgs[msgs.length - 1];
      setMessages(msgs);
      if (!l.partial) {
        setWatching(false);
        clearInterval(t);
        return;
      }
      if ((l.jobAt ?? 0) !== stamp) {
        stamp = l.jobAt ?? 0;
        changed = Date.now();
      } else if (Date.now() - changed > 45_000) {
        setWatching(false);
        clearInterval(t);
      }
    }, 1500);
    return () => {
      alive = false;
      clearInterval(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeId, loading, messages.length, userId]);

  // ciwaanka AI-ga ayaa sameeya
  useEffect(() => {
    if (loading || watching || messages.length < 2) return;
    const rec = chats.find((c) => c.id === activeId);
    const last = messages[messages.length - 1];
    if (!rec || rec.title || titling.current.has(activeId)) return;
    if (last.role !== "assistant" || !last.content || last.content.startsWith("[") || last.partial) return;

    titling.current.add(activeId);
    const id = activeId;
    const first = messages[0].content;
    const apply = (title: string) => {
      const t = title || first.slice(0, 30);
      setChats((prev) => prev.map((c) => (c.id === id ? { ...c, title: t } : c)));
      void renameChat(ctx.current.userId, id, t);
    };

    fetch("/api/title", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: first, answer: last.content.slice(0, 300) }),
    })
      .then((r) => r.json())
      .then((d) => apply(String(d.title ?? "")))
      .catch(() => apply(""));
  }, [loading, watching, messages, chats, activeId]);

  const patch = useCallback((id: string, fn: (m: UiMessage) => UiMessage) => {
    setMessages((prev) => prev.map((m) => (m.id === id ? fn(m) : m)));
  }, []);

  const run = useCallback(
    async (history: UiMessage[], model: ModelChoice, keep: number, userMsg?: UiMessage) => {
      const id = uid();
      const myRun = ++runId.current;
      const startedAt = Date.now();
      let gotText = false;
      let failed = false;
      currentAssistant.current = id;

      const lastUser = history[history.length - 1];
      const reads = (lastUser?.attachments ?? []).filter((a) => a.kind === "file").map((a) => a.name);
      setMessages([...history, { id, role: "assistant", content: "", ...(reads.length ? { reads } : {}) }]);
      setLoading(true);
      if (!ctx.current.project) setLastCookie(activeRef.current);

      const controller = new AbortController();
      abortRef.current = controller;

      const s = ctx.current.profile?.settings;
      const mem = s?.memory !== false;
      const personal = s
        ? {
            nickname: mem ? s.nickname : undefined,
            occupation: mem ? s.occupation : undefined,
            about: mem ? s.about : undefined,
            instructions: s.instructions,
            tone: s.tone,
          }
        : undefined;
      const proj = ctx.current.project ? { name: ctx.current.project.name, instructions: ctx.current.project.instructions } : undefined;

      let pending = "";
      let pendingThink = "";
      let timer: ReturnType<typeof setTimeout> | null = null;
      const flush = () => {
        timer = null;
        if (!pending && !pendingThink) return;
        const chunk = pending;
        const think = pendingThink;
        pending = "";
        pendingThink = "";
        const first = !gotText && !!chunk;
        if (chunk) gotText = true;
        patch(id, (m) => ({ ...m, content: m.content + chunk, thinking: (m.thinking ?? "") + think, thinkMs: first ? Date.now() - startedAt : m.thinkMs }));
      };
      const schedule = () => {
        if (!timer) timer = setTimeout(flush, 40);
      };
      const settle = () => {
        if (timer) clearTimeout(timer);
        flush();
      };

      const handle = (ev: StreamEv) => {
        if (ev.t === "provider") {
          settle();
          patch(id, (m) => ({ ...m, providers: [...(m.providers ?? []), ev.name ?? ""], thinking: "" }));
        } else if (ev.t === "thinking") {
          pendingThink += ev.v ?? "";
          schedule();
        } else if (ev.t === "search") {
          patch(id, (m) => ({ ...m, searches: [...(m.searches ?? []), ev.v ?? ""] }));
        } else if (ev.t === "source") {
          patch(id, (m) =>
            m.sources?.some((x) => x.url === ev.url) ? m : { ...m, sources: [...(m.sources ?? []), { title: ev.title ?? "", url: ev.url ?? "" }] }
          );
        } else if (ev.t === "text") {
          pending += ev.v ?? "";
          schedule();
        } else if (ev.t === "error") {
          settle();
          failed = true;
          if (!gotText) patch(id, (m) => ({ ...m, content: `[${ev.v ?? "Cilad"}]` }));
        }
      };

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chatId: activeRef.current,
            assistantId: id,
            keep,
            userMsg: userMsg ? strip([userMsg])[0] : undefined,
            projectId: ctx.current.project?.id ?? null,
            model,
            personal,
            project: proj,
            search: ctx.current.profile?.settings.webSearch !== false,
            messages: history.map(toApi).filter((m) => m.content.trim()).slice(-30),
          }),
          signal: controller.signal,
        });

        if (!res.ok || !res.body) {
          const data = await res.json().catch(() => null);
          throw new Error(data?.error ?? `HTTP ${res.status}`);
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buf = "";
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buf += decoder.decode(value, { stream: true });
          const lines = buf.split("\n");
          buf = lines.pop() ?? "";
          for (const line of lines) {
            if (!line.trim()) continue;
            try {
              handle(JSON.parse(line) as StreamEv);
            } catch {
              /* sadar jaban */
            }
          }
        }

        settle();
        if (!gotText && !failed) patch(id, (m) => ({ ...m, content: "[Jawaab madhan. Isku day mar kale.]" }));
      } catch (err) {
        settle();
        // browser-ku wuu xidhmay: server-ku jawaabta wuu sii dhammaystirayaa, soo laabashadana waa la arkaa
        if ((err as Error).name === "AbortError") return;
        const msg = err instanceof Error ? err.message : "Cilad aan la garanayn";
        patch(id, (m) => ({ ...m, content: m.content || `[${msg}]` }));
      } finally {
        if (runId.current === myRun) setLoading(false);
      }
    },
    [patch]
  );

  const send = useCallback(
    (text: string, model: ModelChoice, attachments: Attachment[] = []) => {
      const content = text.trim();
      if ((!content && attachments.length === 0) || loading) return;
      const msg: UiMessage = { id: uid(), role: "user", content, ...(attachments.length ? { attachments } : {}) };
      void run([...messages, msg], model, messages.length, msg);
    },
    [messages, loading, run]
  );

  // chat cusub oo isla markiiba la bilaabo (fariinta guest-ka ee la xafiday)
  const sendNew = useCallback(
    (text: string, model: ModelChoice, attachments: Attachment[] = []) => {
      const content = text.trim();
      if (!content && attachments.length === 0) return;
      abortRef.current?.abort();
      const id = uid();
      activeRef.current = id;
      setActiveId(id);
      const msg: UiMessage = { id: uid(), role: "user", content, ...(attachments.length ? { attachments } : {}) };
      void run([msg], model, 0, msg);
    },
    [run]
  );

  const retry = useCallback(
    (assistantId: string, model: ModelChoice) => {
      if (loading) return;
      const idx = messages.findIndex((m) => m.id === assistantId);
      if (idx <= 0) return;
      void run(messages.slice(0, idx), model, idx);
    },
    [messages, loading, run]
  );

  const edit = useCallback(
    (userMsgId: string, text: string, model: ModelChoice) => {
      const content = text.trim();
      if (!content) return;
      const idx = messages.findIndex((m) => m.id === userMsgId);
      if (idx < 0) return;
      if (loading) {
        abortRef.current?.abort();
        stopRemote(currentAssistant.current, "supersede");
      }
      const edited = { ...messages[idx], content };
      void run([...messages.slice(0, idx), edited], model, idx, edited);
    },
    [messages, loading, run]
  );

  const stop = useCallback(() => {
    abortRef.current?.abort();
    stopRemote(currentAssistant.current, "stop");
  }, []);

  const newChat = useCallback(() => {
    abortRef.current?.abort();
    setMessages([]);
    const id = uid();
    activeRef.current = id;
    setActiveId(id);
    setLoading(false);
    setLastCookie(null);
  }, []);

  const openChat = useCallback(async (id: string) => {
    const rec = chatsRef.current.find((c) => c.id === id);
    if (!rec) return;
    abortRef.current?.abort();
    setLoading(false);
    let msgs = rec.messages;
    if (msgs.length === 0 && ctx.current.userId) {
      msgs = await loadMessages(id);
      setChats((prev) => prev.map((c) => (c.id === id ? { ...c, messages: msgs } : c)));
    }
    setMessages(msgs);
    activeRef.current = id;
    setActiveId(id);
    if (!ctx.current.project) setLastCookie(id);
  }, []);

  const deleteChat = useCallback(
    (id: string) => {
      setChats((prev) => prev.filter((c) => c.id !== id));
      void removeChat(ctx.current.userId, id);
      if (id === activeId) newChat();
    },
    [activeId, newChat]
  );

  const pid = project?.id ?? null;
  const visible = chats.filter((c) => (c.projectId ?? null) === pid);

  return {
    messages,
    loading,
    watching,
    chats: visible,
    activeId,
    ready: authReady && loaded,
    send,
    sendNew,
    retry,
    edit,
    stop,
    newChat,
    openChat,
    deleteChat,
  };
}
