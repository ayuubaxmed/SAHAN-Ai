import { SiteHeader } from "@/components/SiteHeader";

const installs = [
  { os: "macOS / Linux", cmd: "curl -fsSL https://sahanai.com/install.sh | bash" },
  { os: "Windows (PowerShell)", cmd: "irm https://sahanai.com/install.ps1 | iex" },
  { os: "npm", cmd: "npm install -g sahan" },
];

export default function CodePage() {
  return (
    <div className="min-h-dvh">
      <SiteHeader />
      <section className="mx-auto w-full max-w-3xl px-4 py-16">
        <h1 className="text-3xl font-semibold tracking-tight">Sahan Coding</h1>
        <p className="mt-3 text-[var(--muted)]">
          Agent coding ah oo ku shaqeeya terminal-ka. Rakibid iyo Docs halkan ayay ku yaalliin.
        </p>
        <p className="mt-2 inline-block rounded-md border border-[var(--border)] px-2 py-1 text-xs text-[var(--muted)]">
          Soo socda: CLI-ga weli lama dhisin
        </p>
        <div className="mt-10 space-y-6">
          {installs.map((i) => (
            <div key={i.os}>
              <p className="mb-2 text-sm text-[var(--muted)]">{i.os}</p>
              <pre className="overflow-x-auto rounded-lg border border-[var(--border)] bg-[var(--card)] p-4 text-sm">
                <code>{i.cmd}</code>
              </pre>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
