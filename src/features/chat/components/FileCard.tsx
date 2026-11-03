"use client";

import { useState } from "react";
import { useI18n } from "@/i18n/I18nProvider";
import { createZip } from "@/lib/zip";
import { Ico } from "./Icons";

function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const btn = "rounded-lg border border-[var(--border)] px-2.5 py-1.5 text-xs hover:bg-white/10";

export function FileCard({ name, code, writing }: { name: string; code: string; writing: boolean }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const lines = code ? code.split("\n").length : 0;
  const base = name.split("/").pop() || name;

  return (
    <div className="my-3 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--card)]">
      <div className="flex items-center gap-3 px-3 py-2.5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-[var(--muted)]">
          <Ico.Folder />
        </span>
        <button onClick={() => setOpen((o) => !o)} className="min-w-0 flex-1 text-left">
          <span className="block truncate text-sm font-medium">{name}</span>
          <span className="block text-xs text-[var(--muted)]">{writing ? t("Waa la qorayaa...") : t("{n} sadar", { n: lines })}</span>
        </button>
        {writing ? (
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/20 border-t-white/80" />
        ) : (
          <div className="flex gap-1.5">
            <button
              className={btn}
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(code);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1500);
                } catch {
                  /* clipboard lama heli karo */
                }
              }}
            >
              {copied ? t("La koobiyay") : t("Koobi")}
            </button>
            <button className={btn} onClick={() => download(new Blob([code], { type: "text/plain" }), base)}>
              {t("Soo deji")}
            </button>
          </div>
        )}
      </div>
      {(open || writing) && (
        <pre className="max-h-72 overflow-auto border-t border-[var(--border)] p-3 text-[12.5px] leading-relaxed">
          <code>{writing ? code.split("\n").slice(-12).join("\n") : code}</code>
        </pre>
      )}
    </div>
  );
}

export function ZipButton({ files }: { files: { name: string; content: string }[] }) {
  const { t } = useI18n();
  return (
    <button onClick={() => download(createZip(files), "sahan-files.zip")} className="rounded-xl border border-[var(--border)] px-4 py-2 text-sm hover:bg-white/10">
      {t("Soo deji dhammaan ({n}) .zip", { n: files.length })}
    </button>
  );
}
