import type { Metadata, Viewport } from "next";
import type { CSSProperties } from "react";
import "./globals.css";
import { AuthProvider } from "@/features/auth/AuthProvider";
import { I18nProvider } from "@/i18n/I18nProvider";
import { LANGS } from "@/i18n/languages";
import { getDict, resolveLang } from "@/i18n/server";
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
  const lang = await resolveLang(s?.uiLang);
  const dict = await getDict(lang);
  const rtl = LANGS.find((l) => l.code === lang)?.rtl ?? false;
  const theme = s?.theme === "light" ? "light" : "dark";
  const key = s?.accent ?? "white";
  const a = theme === "light" && key === "white" ? { bg: "#111111", fg: "#ffffff" } : (ACCENTS[key] ?? ACCENTS.white);

  return (
    <html
      lang={lang}
      dir={rtl ? "rtl" : "ltr"}
      data-theme={theme}
      data-font={s?.font ?? "default"}
      style={{ "--accent": a.bg, "--accent-fg": a.fg } as CSSProperties}
      suppressHydrationWarning
    >
      <body>
        <I18nProvider lang={lang} dict={dict}>
          <AuthProvider initial={boot}>{children}</AuthProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
