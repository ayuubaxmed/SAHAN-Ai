import type { AIProvider, ChatMessage, StreamEvent } from "./types";

interface Entry {
  name: string;
  provider: AIProvider;
}

export function withFailover(entries: Entry[]) {
  return {
    async *stream(messages: ChatMessage[], prefer?: string, extra?: string): AsyncIterable<StreamEvent> {
      const ordered = prefer
        ? [...entries.filter((e) => e.name === prefer), ...entries.filter((e) => e.name !== prefer)]
        : entries;
      let lastError: unknown = new Error("Ma jiro provider diyaar ah");

      for (const { name, provider } of ordered) {
        let started = false;
        try {
          console.log("AI_TRY", name);
          yield { type: "provider", name };
          for await (const ev of provider.stream(messages, extra)) {
            if (ev.type === "text") started = true;
            yield ev;
          }
          if (started) return;
          throw new Error("Jawaab madhan");
        } catch (err) {
          const msg = err instanceof Error ? err.message : String(err);
          console.error("AI_FAIL", name, msg.slice(0, 200));
          lastError = err;
          if (started) throw err;
        }
      }

      throw lastError;
    },
  };
}
