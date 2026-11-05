export type ModelChoice = "auto" | "xai" | "groq" | "deepseek" | "free";

export const MODEL_OPTIONS: { id: ModelChoice; label: string; hint: string }[] = [
  { id: "auto", label: "Auto", hint: "Kan ugu fiican, iskiis ayuu u beddelaa" },
  { id: "xai", label: "Grok", hint: "Grok (xAI), xoog badan" },
  { id: "groq", label: "Groq", hint: "Aad u dhaqso badan" },
  { id: "deepseek", label: "DeepSeek", hint: "Xoog badan (OpenRouter)" },
  { id: "free", label: "Bilaash", hint: "Model bilaash ah (OpenRouter)" },
];

export const PROVIDER_LABEL: Record<string, string> = {
  xai: "Grok",
  groq: "Groq",
  deepseek: "DeepSeek",
  free: "Bilaash",
};

export interface UiSource {
  title: string;
  url: string;
}

export type Attachment =
  | { kind: "image"; name: string; thumb: string; full?: string }
  | { kind: "file"; name: string; size: number; text: string };

export interface UiMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  thinking?: string;
  providers?: string[];
  thinkMs?: number;
  searches?: string[];
  sources?: UiSource[];
  attachments?: Attachment[];
  reads?: string[];
  partial?: boolean;
  jobAt?: number;
}
