"use client";

import { useEffect, useRef, useState } from "react";
import type { UiMessage } from "../types";
import { AssistantItem, UserItem } from "./MessageItem";

interface Props {
  messages: UiMessage[];
  loading: boolean;
  chatKey: string;
  onRetry: (id: string) => void;
  onEdit: (id: string, text: string) => void;
}

export function MessageList({ messages, loading, chatKey, onRetry, onEdit }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const lastLen = useRef(messages.length);
  const [typing, setTyping] = useState(false);

  // chat la furay: hoos (ugu dambeeya) ayaa la tusayaa
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
    lastLen.current = messages.length;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chatKey]);

  // fariin la diray: fariintaadu kor ayay u kacdaa, jawaabtuna hoosteeda ayay ka socotaa (hoos looma qaadayo)
  useEffect(() => {
    const n = messages.length;
    const last = messages[n - 1];
    const prev = messages[n - 2];
    if (n > lastLen.current && last?.role === "assistant" && last.content === "" && prev?.role === "user") {
      const el = innerRef.current?.querySelector<HTMLElement>(`[data-mid="${prev.id}"]`);
      scrollRef.current?.scrollTo({ top: Math.max(0, (el?.offsetTop ?? 0) - 12), behavior: "smooth" });
    }
    lastLen.current = n;
  }, [messages]);

  return (
    <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto">
      <div ref={innerRef} className="relative mx-auto w-full max-w-3xl space-y-7 px-4 py-6">
        {messages.map((m, i) => {
          const isLast = i === messages.length - 1;
          return (
            <div
              key={m.id}
              data-mid={m.id}
              style={isLast && m.role === "assistant" ? { minHeight: "calc(100dvh - 13rem)" } : undefined}
            >
              {m.role === "user" ? (
                <UserItem m={m} canEdit={loading || typing} onEdit={onEdit} />
              ) : (
                <AssistantItem m={m} busy={loading && isLast} onRetry={onRetry} onTyping={isLast ? setTyping : undefined} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
