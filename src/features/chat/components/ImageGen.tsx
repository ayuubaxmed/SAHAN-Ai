"use client";

import { useState } from "react";
import { useI18n } from "@/i18n/I18nProvider";

export function ImageGen({ prompt, ready }: { prompt: string; ready: boolean }) {
  const { t } = useI18n();
  const [seed, setSeed] = useState(1);
  const [state, setState] = useState<"loading" | "ok" | "err">("loading");
  const clean = prompt.slice(0, 600);
  const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(clean)}?width=1024&height=1024&nologo=true&seed=${seed}`;
  const btn = "rounded-lg border border-[var(--border)] px-2.5 py-1.5 text-xs hover:bg-white/10";

  async function save() {
    try {
      const blob = await (await fetch(url)).blob();
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "sahan-image.png";
      a.click();
      URL.revokeObjectURL(a.href);
    } catch {
      window.open(url, "_blank");
    }
  }

  const loading = !ready || state === "loading";

  return (
    <div className="my-3 max-w-sm overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)]">
      <div className="relative aspect-square overflow-hidden">
        {state !== "ok" && <div className="img-shimmer absolute inset-0" />}
        {loading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-sm text-white/90">
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
            <span>{t("Sawirka waa la abuurayaa...")}</span>
          </div>
        )}
        {ready && state === "err" && (
          <div className="absolute inset-0 flex items-center justify-center p-4 text-center text-sm text-white/90">{t("Sawirka lama sameyn karo. Isku day mar kale.")}</div>
        )}
        {ready && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={seed}
            src={url}
            alt={clean}
            onLoad={() => setState("ok")}
            onError={() => setState("err")}
            className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 ${state === "ok" ? "scale-100 opacity-100 blur-0" : "scale-105 opacity-0 blur-2xl"}`}
          />
        )}
      </div>
      {ready && (
        <div className="flex gap-2 p-2">
          <button className={btn} onClick={save}>{t("Soo deji")}</button>
          <button
            className={btn}
            onClick={() => {
              setState("loading");
              setSeed((s) => s + 1);
            }}
          >
            {t("Dib u samee")}
          </button>
        </div>
      )}
    </div>
  );
}
