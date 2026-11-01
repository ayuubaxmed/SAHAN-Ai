import { getBrowserClient } from "@/lib/supabase/client";
import type { UiMessage } from "./types";

export interface ChatRecord {
  id: string;
  title: string;
  updatedAt: number;
  messages: UiMessage[];
  projectId?: string | null;
}

const KEY = "sahan:chats:v1";

function localLoad(): ChatRecord[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]") as ChatRecord[];
  } catch {
    return [];
  }
}

function localSave(list: ChatRecord[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list.slice(0, 100)));
  } catch {
    /* storage buuxa */
  }
}

export async function loadChats(userId: string | null): Promise<ChatRecord[]> {
  if (!userId) return localLoad();
  try {
    const { data } = await getBrowserClient()
      .from("chats")
      .select("id,title,messages,updated_at,project_id")
      .order("updated_at", { ascending: false })
      .limit(200);
    return (data ?? []).map((r) => ({
      id: r.id as string,
      title: (r.title as string) ?? "",
      messages: (r.messages as UiMessage[]) ?? [],
      updatedAt: new Date(r.updated_at as string).getTime(),
      projectId: (r.project_id as string | null) ?? null,
    }));
  } catch {
    return [];
  }
}

export async function saveChat(userId: string | null, rec: ChatRecord) {
  if (!userId) return localSave([rec, ...localLoad().filter((c) => c.id !== rec.id)]);
  await getBrowserClient().from("chats").upsert({
    id: rec.id,
    user_id: userId,
    project_id: rec.projectId ?? null,
    title: rec.title,
    messages: rec.messages,
    updated_at: new Date(rec.updatedAt).toISOString(),
  });
}

export async function removeChat(userId: string | null, id: string) {
  if (!userId) return localSave(localLoad().filter((c) => c.id !== id));
  await getBrowserClient().from("chats").delete().eq("id", id);
}

export async function clearChats(userId: string | null) {
  if (!userId) return localSave([]);
  await getBrowserClient().from("chats").delete().eq("user_id", userId);
}
