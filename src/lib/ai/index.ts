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
    }),
  });
}

if (process.env.ZAI_API_KEY) {
  entries.push({
    name: "zai",
    provider: createOpenAICompatible({
      name: "Z.ai",
      baseUrl: process.env.ZAI_BASE_URL ?? "https://api.z.ai/api/paas/v4",
      apiKey: process.env.ZAI_API_KEY,
      model: process.env.ZAI_MODEL ?? "glm-5.2",
    }),
  });
}

if (process.env.MISTRAL_API_KEY) {
  entries.push({
    name: "mistral",
    provider: createOpenAICompatible({
      name: "Mistral",
      baseUrl: "https://api.mistral.ai/v1",
      apiKey: process.env.MISTRAL_API_KEY,
      model: process.env.MISTRAL_MODEL ?? "mistral-small-latest",
    }),
  });
}

if (process.env.GEMINI_API_KEY) {
  entries.push({ name: "gemini", provider: geminiProvider });
}

export const ai = withFailover(entries);
