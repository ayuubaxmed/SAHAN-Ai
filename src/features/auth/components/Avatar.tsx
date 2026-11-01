export function Avatar({ name, url, size = 32 }: { name: string; url?: string | null; size?: number }) {
  const style = { width: size, height: size, fontSize: size * 0.4 };
  if (url) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={url} alt="" style={style} className="rounded-full object-cover" />;
  }
  return (
    <span
      style={style}
      className="flex shrink-0 items-center justify-center rounded-full bg-[var(--accent)] font-semibold text-[var(--accent-fg)]"
    >
      {(name || "?").trim().slice(0, 2).toUpperCase()}
    </span>
  );
}
