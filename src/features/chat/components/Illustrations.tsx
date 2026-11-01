const wrap = { viewBox: "0 0 160 110", className: "h-full w-full", fill: "none" } as const;

export function Art({ kind }: { kind: "fullstack" | "images" | "data" | "search" }) {
  if (kind === "fullstack") {
    return (
      <svg {...wrap}>
        <rect x="14" y="12" width="132" height="86" rx="8" fill="#161616" stroke="#2f2f2f" />
        <rect x="14" y="12" width="132" height="16" rx="8" fill="#202020" />
        <circle cx="26" cy="20" r="3" fill="#ef4444" />
        <circle cx="36" cy="20" r="3" fill="#eab308" />
        <circle cx="46" cy="20" r="3" fill="#22c55e" />
        <rect x="26" y="38" width="56" height="7" rx="3" fill="#3b82f6" />
        <rect x="26" y="52" width="100" height="5" rx="2.5" fill="#3a3a3a" />
        <rect x="26" y="63" width="82" height="5" rx="2.5" fill="#3a3a3a" />
        <rect x="26" y="78" width="34" height="10" rx="5" fill="#8b5cf6" />
      </svg>
    );
  }
  if (kind === "images") {
    return (
      <svg {...wrap}>
        <rect x="22" y="14" width="116" height="82" rx="8" fill="#161616" stroke="#2f2f2f" />
        <circle cx="52" cy="40" r="9" fill="#f97316" />
        <path d="M22 84l36-30 26 22 18-14 36 26v8a8 8 0 0 1-8 8H30a8 8 0 0 1-8-8z" fill="#3b82f6" opacity=".85" />
        <path d="M84 76l18-14 36 26" stroke="#8b5cf6" strokeWidth="3" />
      </svg>
    );
  }
  if (kind === "data") {
    return (
      <svg {...wrap}>
        <rect x="14" y="12" width="132" height="86" rx="8" fill="#161616" stroke="#2f2f2f" />
        <rect x="32" y="62" width="14" height="26" rx="3" fill="#3b82f6" />
        <rect x="54" y="46" width="14" height="42" rx="3" fill="#22c55e" />
        <rect x="76" y="54" width="14" height="34" rx="3" fill="#eab308" />
        <rect x="98" y="30" width="14" height="58" rx="3" fill="#8b5cf6" />
        <path d="M30 56l24-14 24 6 36-22" stroke="#f97316" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg {...wrap}>
      <circle cx="72" cy="52" r="32" fill="#161616" stroke="#2f2f2f" />
      <ellipse cx="72" cy="52" rx="14" ry="32" stroke="#2f2f2f" />
      <path d="M40 52h64M46 36h52M46 68h52" stroke="#2f2f2f" />
      <circle cx="96" cy="70" r="16" fill="#0a0a0a" stroke="#3b82f6" strokeWidth="4" />
      <path d="M108 82l18 18" stroke="#3b82f6" strokeWidth="6" strokeLinecap="round" />
    </svg>
  );
}
