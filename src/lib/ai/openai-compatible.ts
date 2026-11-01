import { getSystemPrompt } from "./prompt";
import type { AIProvider, ChatMessage } from "./types";

interface Config {
  name: string;
  baseUrl: string;
  apiKey: string;
  model: string;
  visionModel?: string;
  headers?: Record<string, string>;
  extraBody?: Record<string, unknown>;
}

const CONNECT_TIMEOUT_MS = 20_000;

function toWire(m: ChatMessage) {
  if (!m.images?.length) return { role: m.role, content: m.content };
  return {
    role: m.role,
    content: [
      { type: "text", text: m.content },
      ...m.images.map((url) => ({ type: "image_url", image_url: { url } })),
    ],
  };
}

export function createOpenAICompatible(cfg: Config): AIProvider {
  return {
    async *stream(messages: ChatMessage[], extra?: string) {
      const hasImages = messages.some((m) => m.images?.length);
      const model = hasImages && cfg.visionModel ? cfg.visionModel : cfg.model;
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), CONNECT_TIMEOUT_MS);
      let res: Response;

      try {
        res = await fetch(`${cfg.baseUrl}/chat/completions`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${cfg.apiKey}`, ...cfg.headers },
          body: JSON.stringify({
            model,
            stream: true,
            ...(model.includes("gpt-oss") ? { reasoning_effort: "low" } : {}),
            ...cfg.extraBody,
            messages: [{ role: "system", content: getSystemPrompt(extra) }, ...messages.map(toWire)],
          }),
          signal: ctrl.signal,
        });
      } finally {
        clearTimeout(timer);
      }

      if (!res.ok || !res.body) {
        const text = await res.text().catch(() => "");
        throw new Error(`${cfg.name} HTTP ${res.status} ${text.slice(0, 150)}`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith("data:")) continue;
          const payload = trimmed.slice(5).trim();
          if (payload === "[DONE]") return;
          try {
            const delta = JSON.parse(payload)?.choices?.[0]?.delta;
            const thinking = delta?.reasoning ?? delta?.reasoning_content;
            if (thinking) yield { type: "thinking" as const, text: String(thinking) };
            if (delta?.content) yield { type: "text" as const, text: String(delta.content) };
          } catch {
            /* sadar aan dhamaystirneyn */
          }
        }
      }
    },
  };
}
