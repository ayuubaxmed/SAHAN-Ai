import { geminiProvider } from "./gemini";
import { createOpenAICompatible } from "./openai-compatible";
import { withFailover } from "./failover";
import type { AIProvider } from "./types";

const entries: { name: string; provider: AIProvider }[] = [];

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

if (process.env.GEMINI_API_KEY) {
  entries.push({ name: "gemini", provider: geminiProvider });
}

export const ai = withFailover(entries);
