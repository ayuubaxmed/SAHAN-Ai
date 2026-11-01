import Link from "next/link";
import { Ico } from "@/features/chat/components/Icons";

export function ComingSoon({ title, text }: { title: string; text: string }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex h-14 items-center gap-2 px-3 pt-[env(safe-area-inset-top)]">
        <Link href="/?menu=1" className="rounded-md p-2 text-[var(--muted)] hover:bg-white/10">
          <Ico.Back />
        </Link>
        <span className="text-sm font-semibold">{title}</span>
      </header>
      <main className="flex flex-1 flex-col items-center justify-center px-6 pb-20 text-center">
        <p className="text-lg font-medium">{title}</p>
        <p className="mt-2 max-w-xs text-sm text-[var(--muted)]">{text}</p>
      </main>
    </div>
  );
}
