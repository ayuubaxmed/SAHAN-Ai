import type { Attachment } from "./types";

const TEXT_EXT = /\.(txt|md|csv|json|jsx?|tsx?|py|html?|css|java|c|cpp|h|go|rs|php|sql|xml|ya?ml|sh|ini|toml|log|env|rb|kt|swift)$/i;

export function formatSize(n: number) {
  return n < 1024 ? `${n} B` : n < 1_048_576 ? `${(n / 1024).toFixed(0)} KB` : `${(n / 1_048_576).toFixed(1)} MB`;
}

function scale(img: HTMLImageElement, max: number, quality: number) {
  const r = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(img.naturalWidth * r));
  c.height = Math.max(1, Math.round(img.naturalHeight * r));
  c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", quality);
}

// Cilad koodhadh: "img" | "type" | "big" | "read" (ChatInput ayaa u tarjuma)
export async function readImage(file: File, onProgress: (p: number) => void): Promise<Attachment> {
  const url = URL.createObjectURL(file);
  try {
    onProgress(10);
    const img = new Image();
    img.src = url;
    await img.decode();
    onProgress(45);
    const thumb = scale(img, 320, 0.7);
    onProgress(70);
    const full = scale(img, 1280, 0.8);
    onProgress(100);
    return { kind: "image", name: file.name, thumb, full };
  } catch {
    throw new Error("img");
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function readFile(file: File, onProgress: (p: number) => void): Promise<Attachment> {
  return new Promise((resolve, reject) => {
    if (!TEXT_EXT.test(file.name) && !file.type.startsWith("text/")) return reject(new Error("type"));
    if (file.size > 400_000) return reject(new Error("big"));
    const r = new FileReader();
    r.onprogress = (e) => {
      if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100));
    };
    r.onload = () => {
      onProgress(100);
      resolve({ kind: "file", name: file.name, size: file.size, text: String(r.result ?? "").slice(0, 40_000) });
    };
    r.onerror = () => reject(new Error("read"));
    r.readAsText(file);
  });
}
