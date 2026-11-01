import { GoogleGenAI } from "@google/genai";
import { getEnv } from "@/lib/config/env";
import { getSystemPrompt } from "./prompt";
import type { AIProvider } from "./types";

const FALLBACKS = ["gemini-3.7-flash", "gemini-flash-latest"];
const FIRST_CHUNK_TIMEOUT_MS = 20_000;

export const geminiProvider: AIProvider = {
  async *stream(messages, extra) {
    const env = getEnv();
    const client = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
    const models = [...new Set([env.GEMINI_MODEL, ...FALLBACKS])];
    let lastError: unknown;

    for (const model of models) {
      let started = false;
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), FIRST_CHUNK_TIMEOUT_MS);

      try {
        const response = await client.models.generateContentStream({
          model,
          contents: messages.map((m) => ({
            role: m.role === "assistant" ? "model" : "user",
            parts: [{ text: m.content }],
          })),
          config: { systemInstruction: getSystemPrompt(extra), abortSignal: ctrl.signal },
        });

        for await (const chunk of response) {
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

    throw lastError;
  },
};
