"use client";

import { useState } from "react";

export function ImageGen({ prompt, ready }: { prompt: string; ready: boolean }) {
  const [seed, setSeed] = useState(1);
  const [state, setState] = useState<"loading" | "ok" | "err">("loading");
  const clean = prompt.slice(0, 600);
  const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(clean)}?width=1024&height=1024&nologo=true&seed=${seed}`;

  if (!ready) {
    return <div className="my-3 rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 text-sm text-[var(--muted)]">Sawirka waa la qorayaa...</div>;
  }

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

  return (
    <div className="my-3 max-w-sm overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--card)]">
      <div className="relative aspect-square">
        {state === "loading" && (
          <div className="absolute inset-0 flex items-center justify-center text-sm text-[var(--muted)]">Sawirka waa la sameynayaa...</div>
        )}
        {state === "err" && (
          <div className="absolute inset-0 flex items-center justify-center p-4 text-center text-sm text-[var(--muted)]">Sawirka lama sameyn karo. Isku day mar kale.</div>
        )}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          key={seed}
          src={url}
          alt={clean}
          loading="lazy"
          onLoad={() => setState("ok")}
          onError={() => setState("err")}
          className={`h-full w-full object-cover ${state === "ok" ? "" : "opacity-0"}`}
        />
      </div>
      <div className="flex gap-2 p-2">
        <button className="rounded-lg border border-[var(--border)] px-2.5 py-1.5 text-xs hover:bg-white/10" onClick={save}>
          Soo deji
        </button>
        <button
          className="rounded-lg border border-[var(--border)] px-2.5 py-1.5 text-xs hover:bg-white/10"
          onClick={() => {
            setState("loading");
            setSeed((s) => s + 1);
          }}
        >
          Dib u samee
        </button>
      </div>
    </div>
  );
}
