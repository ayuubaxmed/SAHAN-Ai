export type Role = "user" | "assistant";

export interface ChatMessage {
  role: Role;
  content: string;
}

export type StreamEvent =
  | { type: "provider"; name: string }
  | { type: "thinking"; text: string }
  | { type: "text"; text: string };

export interface AIProvider {
  stream(messages: ChatMessage[], extra?: string): AsyncIterable<StreamEvent>;
}
