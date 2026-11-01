"use client";

import { useEffect, useRef, useState } from "react";
import type { UiMessage } from "../types";
import { AssistantItem, UserItem } from "./MessageItem";

interface Props {
  messages: UiMessage[];
  loading: boolean;
  onRetry: (id: string) => void;
  onEdit: (id: string, text: string) => void;
}

export function MessageList({ messages, loading, onRetry, onEdit }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const stick = useRef(true);
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    const el = scrollRef.current;
    const inner = innerRef.current;
    if (!el || !inner) return;

    const onScroll = () => {
      stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 120;
    };
    el.addEventListener("scroll", onScroll);

    const ro = new ResizeObserver(() => {
      if (stick.current) el.scrollTop = el.scrollHeight;
    });
    ro.observe(inner);

    return () => {
      el.removeEventListener("scroll", onScroll);
      ro.disconnect();
    };
  }, []);

  useEffect(() => {
    if (messages[messages.length - 1]?.role === "user") stick.current = true;
  }, [messages]);

  return (
    <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto">
      <div ref={innerRef} className="mx-auto w-full max-w-3xl space-y-7 px-4 py-6">
        {messages.map((m, i) =>
          m.role === "user" ? (
            <UserItem key={m.id} m={m} canEdit={loading || typing} onEdit={onEdit} />
          ) : (
            <AssistantItem
              key={m.id}
              m={m}
              busy={loading && i === messages.length - 1}
              onRetry={onRetry}
              onTyping={i === messages.length - 1 ? setTyping : undefined}
            />
          )
        )}
      </div>
    </div>
  );
}
