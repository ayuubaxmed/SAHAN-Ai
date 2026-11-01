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

export async function readImage(file: File): Promise<Attachment> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return { kind: "image", name: file.name, thumb: scale(img, 320, 0.7), full: scale(img, 1280, 0.8) };
  } catch {
    throw new Error("Sawirkan lama akhrin karo. Isku day JPG ama PNG.");
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function readFile(file: File): Promise<Attachment> {
  if (!TEXT_EXT.test(file.name) && !file.type.startsWith("text/")) {
    throw new Error("Nooca file-kan weli lama taageero (PDF iyo Word dhawaan).");
  }
  if (file.size > 400_000) throw new Error("File-ku aad buu u weyn yahay (ugu badnaan 400 KB).");
  const raw = await file.text();
  return { kind: "file", name: file.name, size: file.size, text: raw.slice(0, 40_000) };
}
