import type { Metadata, Viewport } from "next";
import type { CSSProperties } from "react";
import "./globals.css";
import { AuthProvider } from "@/features/auth/AuthProvider";
import { getAuthBoot } from "@/lib/boot";
import { ACCENTS } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Sahan AI",
  description: "Sahan AI iyo Sahan Coding",
};

export const viewport: Viewport = { themeColor: "#0a0a0a", viewportFit: "cover" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const boot = await getAuthBoot();
  const s = boot.profile?.settings;
  const theme = s?.theme === "light" ? "light" : "dark";
  const key = s?.accent ?? "white";
  const a = theme === "light" && key === "white" ? { bg: "#111111", fg: "#ffffff" } : (ACCENTS[key] ?? ACCENTS.white);

  return (
    <html
      lang="so"
      data-theme={theme}
      data-font={s?.font ?? "default"}
      style={{ "--accent": a.bg, "--accent-fg": a.fg } as CSSProperties}
      suppressHydrationWarning
    >
      <body>
        <AuthProvider initial={boot}>{children}</AuthProvider>
      </body>
    </html>
  );
}
