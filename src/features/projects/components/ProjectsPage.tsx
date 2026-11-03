"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/features/auth/AuthProvider";
import { useI18n } from "@/i18n/I18nProvider";
import { Ico } from "@/features/chat/components/Icons";
import { getBrowserClient } from "@/lib/supabase/client";
import { PRESETS, type Preset } from "../presets";
import type { Project } from "../types";

const field =
  "w-full rounded-xl border border-[var(--border)] bg-[var(--card)] px-3.5 py-2.5 text-[15px] outline-none placeholder:text-[var(--muted)] focus:border-white/40";

function Tile({ emoji, from, to, size = 44 }: { emoji: string; from: string; to: string; size?: number }) {
  return (
    <span
      style={{ width: size, height: size, background: `linear-gradient(135deg, ${from}, ${to})`, fontSize: size * 0.5 }}
      className="flex shrink-0 items-center justify-center rounded-xl"
    >
      {emoji}
    </span>
  );
}

export function ProjectsPage() {
  const { t } = useI18n();
  const { user, ready } = useAuth();
  const router = useRouter();
  const [projects, setProjects] = useState<(Project & { kind?: string })[]>([]);
  const [q, setQ] = useState("");
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ name: "", description: "", instructions: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const userId = user?.id;

  useEffect(() => {
    if (!userId) return;
    getBrowserClient()
      .from("projects")
      .select("id,name,description,instructions,kind")
      .order("created_at", { ascending: false })
      .then(({ data }) => setProjects((data ?? []) as (Project & { kind?: string })[]));
  }, [userId]);

  async function create(p: { name: string; description: string; instructions: string; kind: string }) {
    if (!userId) return;
    setBusy(true);
    setError(null);
    const { data, error } = await getBrowserClient()
      .from("projects")
      .insert({ user_id: userId, ...p })
      .select("id")
      .single();
    setBusy(false);
    if (error || !data) return setError(t("Mashruuca lama abuurin. Hubi in schema.sql la ordey."));
    router.push(`/projects/${data.id}`);
  }

  const fromPreset = (p: Preset) => create({ name: p.name, description: p.desc, instructions: p.instructions, kind: p.id });
  const shown = q.trim() ? projects.filter((p) => p.name.toLowerCase().includes(q.toLowerCase())) : projects;
  const presetOf = (kind?: string) => PRESETS.find((p) => p.id === kind);

  return (
    <div className="mx-auto flex min-h-dvh max-w-3xl flex-col px-4 pb-10">
      <header className="flex h-14 items-center justify-between pt-[env(safe-area-inset-top)]">
        <div className="flex items-center gap-1">
          <Link href="/?menu=1" className="rounded-md p-2 text-[var(--muted)] hover:bg-white/10" title={t("Dib u noqo")}>
            <Ico.Back />
          </Link>
          <h1 className="text-base font-semibold">{t("Mashaariic")}</h1>
        </div>
        {user && (
          <button onClick={() => setAdding(true)} title={t("Mashruuc cusub")} className="rounded-full bg-[var(--accent)] p-2 text-[var(--accent-fg)]">
            <Ico.Plus />
          </button>
        )}
      </header>

      {ready && !user ? (
        <div className="mt-10 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 text-center">
          <p className="font-medium">{t("Gal si aad mashruuc u samayso")}</p>
          <p className="mt-1 text-sm text-[var(--muted)]">{t("Mashruuc waa goob AI-gu kuu u shaqeeyo, leh tilmaamo u gaar ah.")}</p>
          <Link href="/login" className="mt-4 inline-block rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-[var(--accent-fg)]">
            {t("Gal")}
          </Link>
        </div>
      ) : (
        <>
          <div className="mt-2 flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3.5 py-2.5 text-[var(--muted)]">
            <Ico.Search />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Raadi mashaariic")} className="w-full bg-transparent text-sm text-[var(--fg)] outline-none" />
          </div>

          {error && <p className="mt-3 text-sm text-red-400">{error}</p>}

          {shown.length > 0 && (
            <section className="mt-6">
              <h2 className="mb-2 text-sm text-[var(--muted)]">{t("Mashaariicdaada")}</h2>
              <div className="space-y-2">
                {shown.map((p) => {
                  const pr = presetOf(p.kind);
                  return (
                    <Link key={p.id} href={`/projects/${p.id}`} className="flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-3 hover:border-white/30">
                      <Tile emoji={pr?.emoji ?? "📁"} from={pr?.from ?? "#52525b"} to={pr?.to ?? "#27272a"} />
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium">{p.name}</span>
                        <span className="block truncate text-xs text-[var(--muted)]">{p.description || t("Mashruuc gaar ah")}</span>
                      </span>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}

          <section className="mt-6">
            <h2 className="mb-2 text-sm text-[var(--muted)]">{t("Caan ah")}</h2>
            <div className="grid grid-cols-2 gap-3">
              {PRESETS.map((p) => (
                <button
                  key={p.id}
                  disabled={busy || !user}
                  onClick={() => fromPreset(p)}
                  className="flex flex-col items-start gap-3 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-3 text-left hover:border-white/30 disabled:opacity-50"
                >
                  <Tile emoji={p.emoji} from={p.from} to={p.to} size={48} />
                  <span>
                    <span className="block text-sm font-medium">{t(p.name)}</span>
                    <span className="block text-xs text-[var(--muted)]">{t(p.desc)}</span>
                  </span>
                </button>
              ))}
            </div>
          </section>
        </>
      )}

      {adding && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 sm:items-center">
          <div className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-5">
            <h2 className="text-lg font-semibold">{t("Mashruuc cusub")}</h2>
            <div className="mt-4 space-y-3">
              <input className={field} placeholder={t("Magaca mashruuca")} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <input className={field} placeholder={t("Sharaxaad gaaban (ikhtiyaari)")} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              <textarea
                className={`${field} min-h-28 resize-none`}
                placeholder={t("Tilmaamo AI-ga u ah mashruucan (ikhtiyaari)")}
                value={form.instructions}
                onChange={(e) => setForm({ ...form, instructions: e.target.value })}
              />
            </div>
            <div className="mt-4 flex justify-end gap-2 text-sm">
              <button onClick={() => setAdding(false)} className="rounded-xl px-4 py-2.5 hover:bg-white/10">
                {t("Jooji")}
              </button>
              <button
                disabled={busy || form.name.trim().length < 2}
                onClick={() => create({ ...form, name: form.name.trim(), kind: "custom" })}
                className="rounded-xl bg-[var(--accent)] px-4 py-2.5 font-medium text-[var(--accent-fg)] disabled:opacity-50"
              >
                {t("Samee")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
