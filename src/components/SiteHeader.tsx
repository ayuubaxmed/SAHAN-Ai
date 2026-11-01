import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-10 border-b border-[var(--border)] bg-[var(--bg)]/80 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
        <Link href="/code" className="text-sm font-semibold tracking-tight">
          Sahan Coding
        </Link>
        <Link
          href="/"
          className="rounded-md px-3 py-1.5 text-sm text-[var(--muted)] transition hover:bg-white/5 hover:text-[var(--fg)]"
        >
          Sahan AI
        </Link>
      </div>
    </header>
  );
}
