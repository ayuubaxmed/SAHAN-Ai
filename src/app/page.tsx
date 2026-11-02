import { cookies } from "next/headers";
import { ChatView } from "@/features/chat/components/ChatView";
import { getChatBoot } from "@/lib/boot";

export default async function HomePage() {
  const last = (await cookies()).get("sahan_last")?.value;
  const boot = await getChatBoot(last);
  return <ChatView boot={boot} />;
}
