import type { ReactNode } from "react";

function Svg({ children, size = 16 }: { children: ReactNode; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {children}
    </svg>
  );
}

export const Ico = {
  Mic: () => (
    <Svg size={18}>
      <rect x="9" y="2" width="6" height="12" rx="3" />
      <path d="M5 11a7 7 0 0 0 14 0M12 18v4" />
    </Svg>
  ),
  Speaker: () => (
    <Svg>
      <path d="M11 5 6 9H2v6h4l5 4zM15.5 8.5a5 5 0 0 1 0 7M19 5a9 9 0 0 1 0 14" />
    </Svg>
  ),
  Panel: () => (
    <Svg size={20}>
      <rect x="3" y="3" width="18" height="18" rx="3" />
      <path d="M9 3v18" />
    </Svg>
  ),
  Folder: () => (
    <Svg>
      <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    </Svg>
  ),
  Pic: () => (
    <Svg>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <circle cx="9" cy="9" r="2" />
      <path d="m21 15-5-5L5 21" />
    </Svg>
  ),
  Work: () => (
    <Svg>
      <rect x="2" y="7" width="20" height="14" rx="2" />
      <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
    </Svg>
  ),
  Right: () => (
    <Svg>
      <path d="m9 6 6 6-6 6" />
    </Svg>
  ),
  Menu: () => (
    <Svg size={20}>
      <path d="M4 6h16M4 12h16M4 18h16" />
    </Svg>
  ),
  Trash: () => (
    <Svg size={15}>
      <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />
    </Svg>
  ),
  Search: () => (
    <Svg size={15}>
      <circle cx="11" cy="11" r="7" />
      <path d="m21 21-4.3-4.3" />
    </Svg>
  ),
  Code: () => (
    <Svg size={16}>
      <path d="m16 18 6-6-6-6M8 6l-6 6 6 6" />
    </Svg>
  ),
  Back: () => (
    <Svg size={20}>
      <path d="M19 12H5M12 19l-7-7 7-7" />
    </Svg>
  ),
  Copy: () => (
    <Svg>
      <rect x="9" y="9" width="13" height="13" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </Svg>
  ),
  Check: () => (
    <Svg>
      <path d="M20 6 9 17l-5-5" />
    </Svg>
  ),
  Retry: () => (
    <Svg>
      <path d="M21 12a9 9 0 1 1-3-6.7L21 8" />
      <path d="M21 3v5h-5" />
    </Svg>
  ),
  Edit: () => (
    <Svg>
      <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
    </Svg>
  ),
  Send: () => (
    <Svg size={18}>
      <path d="M12 19V5M5 12l7-7 7 7" />
    </Svg>
  ),
  Stop: () => (
    <Svg size={16}>
      <rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" />
    </Svg>
  ),
  Chevron: () => (
    <Svg size={14}>
      <path d="m6 9 6 6 6-6" />
    </Svg>
  ),
  Plus: () => (
    <Svg size={18}>
      <path d="M5 12h14M12 5v14" />
    </Svg>
  ),
  Close: () => (
    <Svg size={14}>
      <path d="M18 6 6 18M6 6l12 12" />
    </Svg>
  ),
};
