"use client";

import { useState } from "react";
import { useI18n } from "@/i18n/I18nProvider";

export function CodeBlock({ lang, code }: { lang: string; code: string }) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard lama heli karo */
    }
  }

  return (
    <div className="my-3 overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--card)]">
      <div className="flex items-center justify-between border-b border-[var(--border)] px-3 py-1.5 text-xs text-[var(--muted)]">
        <span>{lang || "code"}</span>
        <button onClick={copy} className="rounded px-2 py-0.5 hover:bg-white/10 hover:text-[var(--fg)]">
          {copied ? t("La koobiyay") : t("Koobi")}
        </button>
      </div>
      <pre className="overflow-x-auto p-3 text-[13px] leading-relaxed">
        <code>{code}</code>
      </pre>
    </div>
  );
}
