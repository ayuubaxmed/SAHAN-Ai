import { GoogleGenAI } from "@google/genai";
import { getEnv } from "@/lib/config/env";
import { getSystemPrompt } from "./prompt";
import type { AIProvider } from "./types";

const FALLBACKS = ["gemini-3.7-flash", "gemini-flash-latest"];
const FIRST_CHUNK_TIMEOUT_MS = 30_000;

export const geminiProvider: AIProvider = {
  async *stream(messages, extra, opts) {
    const env = getEnv();
    const client = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
    const models = [...new Set([env.GEMINI_MODEL, ...FALLBACKS])];
    const plans = opts?.search ? [true, false] : [false];
    let lastError: unknown;

    for (const model of models) {
      for (const useSearch of plans) {
        let started = false;
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), FIRST_CHUNK_TIMEOUT_MS);
        const seenQueries = new Set<string>();
        const seenSources = new Set<string>();

        try {
          const response = await client.models.generateContentStream({
            model,
            contents: messages.map((m) => ({
              role: m.role === "assistant" ? "model" : "user",
              parts: [
                { text: m.content },
                ...(m.images ?? []).flatMap((u) => {
                  const mt = /^data:(.+?);base64,(.+)$/.exec(u);
                  return mt ? [{ inlineData: { mimeType: mt[1], data: mt[2] } }] : [];
                }),
              ],
            })),
            config: {
              systemInstruction: getSystemPrompt(extra),
              abortSignal: ctrl.signal,
              ...(useSearch ? { tools: [{ googleSearch: {} }] } : {}),
            },
          });

          for await (const chunk of response) {
            const gm = chunk.candidates?.[0]?.groundingMetadata;
            for (const q of gm?.webSearchQueries ?? []) {
              if (!seenQueries.has(q)) {
                seenQueries.add(q);
                yield { type: "search" as const, query: q };
              }
            }
            for (const c of gm?.groundingChunks ?? []) {
              const url = c.web?.uri;
              if (url && !seenSources.has(url)) {
                seenSources.add(url);
                yield { type: "source" as const, title: c.web?.title ?? url, url };
              }
            }
            if (chunk.text) {
              if (!started) clearTimeout(timer);
              started = true;
              yield { type: "text" as const, text: chunk.text };
            }
          }
          clearTimeout(timer);
          return;
        } catch (err) {
          clearTimeout(timer);
          lastError = err;
          if (started) throw err;
        }
      }
    }

    throw lastError;
  },
};
