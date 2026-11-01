export type Role = "user" | "assistant";

export interface ChatMessage {
  role: Role;
  content: string;
  images?: string[];
}

export type StreamEvent =
  | { type: "provider"; name: string }
  | { type: "thinking"; text: string }
  | { type: "search"; query: string }
  | { type: "source"; title: string; url: string }
  | { type: "text"; text: string };

export interface StreamOptions {
  search?: boolean;
}

export interface AIProvider {
  stream(messages: ChatMessage[], extra?: string, opts?: StreamOptions): AsyncIterable<StreamEvent>;
}
