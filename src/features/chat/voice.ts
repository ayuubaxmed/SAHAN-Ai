export async function startRecording() {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const mime = MediaRecorder.isTypeSupported("audio/webm") ? "audio/webm" : "audio/mp4";
  const rec = new MediaRecorder(stream, { mimeType: mime });
  const chunks: BlobPart[] = [];
  rec.ondataavailable = (e) => {
    if (e.data.size) chunks.push(e.data);
  };
  rec.start();
  const release = () => stream.getTracks().forEach((t) => t.stop());
  return {
    stop: () =>
      new Promise<Blob>((resolve) => {
        rec.onstop = () => {
          release();
          resolve(new Blob(chunks, { type: mime }));
        };
        rec.stop();
      }),
    cancel: () => {
      rec.onstop = null;
      try {
        rec.stop();
      } catch {
        /* horey ayuu joogsaday */
      }
      release();
    },
  };
}

export async function transcribe(blob: Blob, language: string) {
  const fd = new FormData();
  fd.append("audio", blob, blob.type.includes("mp4") ? "audio.mp4" : "audio.webm");
  fd.append("language", language);
  const res = await fetch("/api/transcribe", { method: "POST", body: fd });
  const d = await res.json().catch(() => null);
  if (!res.ok) throw new Error(d?.error ?? "Codka lama beddeli karo.");
  return String(d?.text ?? "");
}

function stripForSpeech(md: string) {
  return md
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]*)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[*_#>~|]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function chunkText(text: string, max = 190) {
  const sentences = text.split(/(?<=[.!?؟])\s+/);
  const out: string[] = [];
  let cur = "";
  for (const s of sentences) {
    if ((cur + " " + s).trim().length <= max) {
      cur = (cur + " " + s).trim();
      continue;
    }
    if (cur) out.push(cur);
    let rest = s;
    while (rest.length > max) {
      const cut = rest.lastIndexOf(" ", max);
      const at = cut > 40 ? cut : max;
      out.push(rest.slice(0, at).trim());
      rest = rest.slice(at).trim();
    }
    cur = rest;
  }
  if (cur) out.push(cur);
  return out;
}

let token = 0;
let audio: HTMLAudioElement | null = null;

export function stopSpeaking() {
  token++;
  audio?.pause();
  audio = null;
}

export async function speakText(text: string): Promise<void> {
  const my = ++token;
  const chunks = chunkText(stripForSpeech(text)).slice(0, 12);
  if (!chunks.length) return;

  const load = async (c: string) => {
    const res = await fetch("/api/speak", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: c }),
    });
    if (!res.ok) {
      const d = await res.json().catch(() => null);
      throw new Error(d?.error ?? "Codka lama samayn karo.");
    }
    return URL.createObjectURL(await res.blob());
  };

  let next: Promise<string> | null = load(chunks[0]);
  next.catch(() => {});

  for (let i = 0; i < chunks.length; i++) {
    if (my !== token) return;
    const url = await next!;
    next = i + 1 < chunks.length ? load(chunks[i + 1]) : null;
    next?.catch(() => {});
    if (my !== token) {
      URL.revokeObjectURL(url);
      return;
    }
    await new Promise<void>((resolve, reject) => {
      const a = new Audio(url);
      audio = a;
      a.onended = () => {
        URL.revokeObjectURL(url);
        resolve();
      };
      a.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error("Codka lama ciyaari karo."));
      };
      void a.play().catch(reject);
    });
  }
}
