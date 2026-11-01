export type ModelChoice = "auto" | "zai" | "groq" | "mistral" | "gemini";

export const MODEL_OPTIONS: { id: ModelChoice; label: string; hint: string }[] = [
  { id: "auto", label: "Auto", hint: "Kan ugu fiican, iskiis ayuu isbeddelaa" },
  { id: "zai", label: "GLM-5.2", hint: "Z.ai, aad u xoog badan" },
  { id: "groq", label: "Groq", hint: "GPT-OSS 120B, aad u dhaqso badan" },
  { id: "mistral", label: "Mistral", hint: "Mistral Small" },
  { id: "gemini", label: "Gemini", hint: "Google Gemini" },
];

export const PROVIDER_LABEL: Record<string, string> = {
  zai: "GLM",
  groq: "Groq",
  mistral: "Mistral",
  gemini: "Gemini",
};

export interface UiMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  thinking?: string;
  providers?: string[];
  thinkMs?: number;
}
