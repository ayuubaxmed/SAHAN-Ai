import Link from "next/link";
import { Ico } from "@/features/chat/components/Icons";

export function LegalPage({ title, updated, sections }: { title: string; updated: string; sections: { h: string; p: string }[] }) {
  return (
    <div className="mx-auto min-h-dvh max-w-2xl px-4 pb-16">
      <header className="flex h-14 items-center gap-2 pt-[env(safe-area-inset-top)]">
        <Link href="/" className="rounded-md p-2 text-[var(--muted)] hover:bg-white/10" title="Dib u noqo">
          <Ico.Back />
        </Link>
        <span className="text-sm font-semibold">Sahan AI</span>
      </header>
      <h1 className="mt-4 text-2xl font-semibold tracking-tight">{title}</h1>
      <p className="mt-1 text-xs text-[var(--muted)]">Cusboonaysiin: {updated}</p>
      <div className="mt-6 space-y-6">
        {sections.map((s, i) => (
          <section key={s.h}>
            <h2 className="text-base font-semibold">{i + 1}. {s.h}</h2>
            <p className="mt-2 text-[15px] leading-7 text-[var(--muted)]">{s.p}</p>
          </section>
        ))}
      </div>
      <div className="mt-10 flex gap-4 text-sm text-[var(--muted)]">
        <Link href="/terms" className="underline underline-offset-4">Shuruudaha Isticmaalka</Link>
        <Link href="/privacy" className="underline underline-offset-4">Qaanuunka Asturnaanta</Link>
      </div>
    </div>
  );
}
