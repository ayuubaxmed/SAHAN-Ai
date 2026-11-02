import type { Attachment, ModelChoice } from "./types";

const KEY = "sahan:pending";

export interface Pending {
  text: string;
  model: ModelChoice;
  attachments: Attachment[];
  at: number;
}

// Fariinta guest-ka waa la xafidaa; marka uu galo ayaa la dirayaa
export function savePending(p: Omit<Pending, "at">) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...p, at: Date.now() }));
  } catch {
    try {
      localStorage.setItem(KEY, JSON.stringify({ ...p, attachments: [], at: Date.now() }));
    } catch {
      /* storage buuxa */
    }
  }
}

export function takePending(): Pending | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    localStorage.removeItem(KEY);
    const p = JSON.parse(raw) as Pending;
    return Date.now() - p.at < 3_600_000 ? p : null;
  } catch {
    return null;
  }
}
