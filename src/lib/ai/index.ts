import { createOpenAICompatible } from "./openai-compatible";
import { withFailover } from "./failover";
import type { AIProvider } from "./types";

const entries: { name: string; provider: AIProvider }[] = [];

if (process.env.XAI_API_KEY) {
  entries.push({
    name: "xai",
    provider: createOpenAICompatible({
      name: "xAI",
      baseUrl: "https://api.x.ai/v1",
      apiKey: process.env.XAI_API_KEY,
      model: process.env.XAI_MODEL ?? "grok-4.7",
    }),
  });
}

if (process.env.GROQ_API_KEY) {
  entries.push({
    name: "groq",
    provider: createOpenAICompatible({
      name: "Groq",
      baseUrl: "https://api.groq.com/openai/v1",
      apiKey: process.env.GROQ_API_KEY,
      model: process.env.GROQ_MODEL ?? "openai/gpt-oss-120b",
      visionModel: process.env.GROQ_VISION_MODEL ?? "qwen/qwen3.8-27b",
    }),
  });
}

if (process.env.OPENROUTER_API_KEY) {
  const base = {
    baseUrl: "https://openrouter.ai/api/v1",
    apiKey: process.env.OPENROUTER_API_KEY,
    headers: { "HTTP-Referer": process.env.NEXT_PUBLIC_SITE_URL ?? "https://sahannew.vercel.app", "X-Title": "Sahan AI" },
  };
  if (process.env.OPENROUTER_MODEL) {
    entries.push({ name: "deepseek", provider: createOpenAICompatible({ ...base, name: "OpenRouter", model: process.env.OPENROUTER_MODEL }) });
  }
  if (process.env.OPENROUTER_FREE_MODEL) {
    entries.push({ name: "free", provider: createOpenAICompatible({ ...base, name: "OpenRouter Free", model: process.env.OPENROUTER_FREE_MODEL }) });
  }
}

export const ai = withFailover(entries);
