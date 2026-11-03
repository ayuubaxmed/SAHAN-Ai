export interface Settings {
  tone?: "default" | "friendly" | "concise" | "professional";
  instructions?: string;
  memory?: boolean;
  nickname?: string;
  occupation?: string;
  about?: string;
  language?: "auto" | "so" | "en";
  accent?: string;
  theme?: "system" | "dark" | "light";
  font?: "default" | "serif" | "mono";
  haptic?: boolean;
  webSearch?: boolean;
  showThinking?: boolean;
  uiLang?: string;
}

export interface Profile {
  username: string;
  avatar_url: string | null;
  settings: Settings;
}

export const ACCENTS: Record<string, { label: string; bg: string; fg: string }> = {
  white: { label: "Caddaan", bg: "#ffffff", fg: "#000000" },
  blue: { label: "Buluug", bg: "#3b82f6", fg: "#ffffff" },
  green: { label: "Cagaar", bg: "#22c55e", fg: "#000000" },
  purple: { label: "Banaafsaji", bg: "#8b5cf6", fg: "#ffffff" },
  orange: { label: "Oranji", bg: "#f97316", fg: "#000000" },
};
