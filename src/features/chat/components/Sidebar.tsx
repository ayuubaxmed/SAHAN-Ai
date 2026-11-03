"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { useAuth } from "@/features/auth/AuthProvider";
import { Avatar } from "@/features/auth/components/Avatar";
import { useI18n } from "@/i18n/I18nProvider";
import type { ChatRecord } from "../storage";
import { Ico } from "./Icons";

interface Props {
  chats: ChatRecord[];
  activeId: string;
  onNew: () => void;
  onOpen: (id: string) => void;
  onDelete: (id: string) => void;
  onClose?: () => void;
}

const NAV: { href: string; label: string; icon: ReactNode; pro?: boolean }[] = [
  { href: "/plans", label: "Sahan Coding", icon: <Ico.Code />, pro: true },
  { href: "/projects", label: "Mashaariic", icon: <Ico.Folder /> },
  { href: "/images", label: "Sawirro", icon: <Ico.Pic /> },
  { href: "/plans", label: "Sahan Shaqo", icon: <Ico.Work />, pro: true },
];

function groupChats(chats: ChatRecord[]) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  const today = d.getTime();
  const day = 86_400_000;
  const groups: { label: string; items: ChatRecord[] }[] = [
    { label: "Maanta", items: [] },
    { label: "Shalay", items: [] },
    { label: "7 maalmood", items: [] },
    { label: "Hore", items: [] },
  ];
  for (const c of chats) {
    const i = c.updatedAt >= today ? 0 : c.updatedAt >= today - day ? 1 : c.updatedAt >= today - 7 * day ? 2 : 3;
    groups[i].items.push(c);
  }
  return groups.filter((g) => g.items.length);
}

export function Sidebar({ chats, activeId, onNew, onOpen, onDelete, onClose }: Props) {
  const { t } = useI18n();
  const { user, profile } = useAuth();
  const [q, setQ] = useState("");
  const list = q.trim() ? chats.filter((c) => (c.title || "").toLowerCase().includes(q.toLowerCase())) : chats;
  const done = () => onClose?.();
  const item = "flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-white/10";

  return (
    <div className="flex h-full flex-col p-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
      <div className="mb-2 flex items-center justify-between px-1">
        <span className="text-sm font-semibold tracking-tight">Sahan AI</span>
        {onClose && (
          <button onClick={onClose} className="rounded-md p-1.5 text-[var(--muted)] hover:bg-white/10">
            <Ico.Close />
          </button>
        )}
      </div>

      <Link href={NAV[0].href} className={item}>
        {NAV[0].icon} {t(NAV[0].label)}
        <span className="ml-auto rounded-full border border-[var(--border)] px-2 py-0.5 text-[10px] text-[var(--muted)]">Pro</span>
      </Link>
      <button
        onClick={() => {
          onNew();
          done();
        }}
        className={item}
      >
        <Ico.Plus /> {t("Chat cusub")}
      </button>
      {NAV.slice(1).map((n) => (
        <Link key={n.label} href={n.href} className={item}>
          {n.icon} {t(n.label)}
          {n.pro && <span className="ml-auto rounded-full border border-[var(--border)] px-2 py-0.5 text-[10px] text-[var(--muted)]">Pro</span>}
        </Link>
      ))}

      <div className="mt-2 flex items-center gap-2 rounded-lg px-3 py-2 text-[var(--muted)] focus-within:bg-white/5">
        <Ico.Search />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t("Raadi chat-yada")}
          className="w-full bg-transparent text-sm outline-none placeholder:text-[var(--muted)]"
        />
      </div>

      <div className="mt-2 min-h-0 flex-1 overflow-y-auto">
        {list.length === 0 && (
          <p className="px-3 py-2 text-xs text-[var(--muted)]">{q ? t("Waxba lama helin.") : t("Chat-yadaadu halkan ayay ka muuqan doonaan.")}</p>
        )}
        {groupChats(list).map((g) => (
          <div key={g.label} className="mb-3">
            <p className="px-3 pb-1 text-xs text-[var(--muted)]">{t(g.label)}</p>
            {g.items.map((c) => (
              <div key={c.id} className={`group flex items-center rounded-lg ${c.id === activeId ? "bg-white/10" : "hover:bg-white/5"}`}>
                <button
                  onClick={() => {
                    onOpen(c.id);
                    done();
                  }}
                  className="min-w-0 flex-1 truncate px-3 py-2 text-left text-sm"
                >
                  {c.title || t("Chat cusub")}
                </button>
                <button
                  title={t("Tirtir")}
                  onClick={() => onDelete(c.id)}
                  className="mr-1 rounded-md p-1.5 text-[var(--muted)] hover:bg-white/10 hover:text-[var(--fg)] md:opacity-0 md:group-hover:opacity-100"
                >
                  <Ico.Trash />
                </button>
              </div>
            ))}
          </div>
        ))}
      </div>

      <div className="border-t border-[var(--border)] pt-3 pb-[env(safe-area-inset-bottom)]">
        {user && profile ? (
          <Link href="/settings" className="flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-white/10">
            <Avatar name={profile.username} url={profile.avatar_url} size={32} />
            <span className="min-w-0 truncate text-sm font-medium">{profile.username}</span>
          </Link>
        ) : (
          <Link href="/login" className="flex items-center justify-center rounded-lg bg-[var(--accent)] px-3 py-2 text-sm font-medium text-[var(--accent-fg)]">
            {t("Gal ama is diiwaangeli")}
          </Link>
        )}
      </div>
    </div>
  );
}
