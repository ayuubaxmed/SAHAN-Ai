export type ModelChoice = "auto" | "groq" | "gemini";

export const MODEL_OPTIONS: { id: ModelChoice; label: string; hint: string }[] = [
  { id: "auto", label: "Auto", hint: "Kan ugu fiican, web search-na wuu leeyahay" },
  { id: "groq", label: "Groq", hint: "Aad u dhaqso badan" },
  { id: "gemini", label: "Gemini", hint: "Google Gemini, web search leh" },
];

export const PROVIDER_LABEL: Record<string, string> = {
  groq: "Groq",
  gemini: "Gemini",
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
}
