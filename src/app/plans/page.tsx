"use client";

import Link from "next/link";
import { Ico } from "@/features/chat/components/Icons";
import { useI18n } from "@/i18n/I18nProvider";

const free = ["Chat leh Groq iyo Gemini", "Raadinta web-ka toos ah", "Mashaariic iyo taariikh", "Settings buuxa"];
const pro = ["Sahan Coding (agent)", "Sahan Shaqo (agent)", "Isticmaal badan", "Mudnaan marka la rabo"];

function Plan({ name, tag, items, current }: { name: string; tag: string; items: string[]; current?: boolean }) {
  const { t } = useI18n();
  return (
    <div className={`rounded-2xl border p-5 ${current ? "border-white/30" : "border-[var(--border)]"} bg-[var(--card)]`}>
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">{name}</h2>
        <span className="rounded-full border border-[var(--border)] px-2.5 py-0.5 text-xs text-[var(--muted)]">{t(tag)}</span>
      </div>
      <ul className="mt-4 space-y-2 text-sm">
        {items.map((i) => (
          <li key={i} className="flex gap-2">
            <Ico.Check /> <span>{t(i)}</span>
          </li>
        ))}
      </ul>
      <button disabled className="mt-5 h-11 w-full rounded-xl bg-[var(--accent)] text-sm font-medium text-[var(--accent-fg)] opacity-50">
        {current ? t("Qorshahaaga hadda") : t("Dhawaan")}
      </button>
    </div>
  );
}

export default function PlansPage() {
  const { t } = useI18n();
  return (
    <div className="mx-auto min-h-dvh max-w-xl px-4 pb-12">
      <header className="relative flex h-14 items-center justify-center pt-[env(safe-area-inset-top)]">
        <Link href="/?menu=1" className="absolute left-0 rounded-md p-2 text-[var(--muted)] hover:bg-white/10" title={t("Dib u noqo")}>
          <Ico.Back />
        </Link>
        <h1 className="text-base font-semibold">{t("Qorshayaasha")}</h1>
      </header>
      <p className="mt-2 text-center text-sm text-[var(--muted)]">{t("Sahan Coding iyo Sahan Shaqo waa agents, waxayna ku imaan doonaan qorshaha Pro.")}</p>
      <div className="mt-6 space-y-4">
        <Plan name="Free" tag="Hadda" items={free} current />
        <Plan name="Pro" tag="Soo socda" items={pro} />
      </div>
    </div>
  );
}
