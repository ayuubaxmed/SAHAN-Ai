"use client";

import { createContext, useCallback, useContext, useMemo } from "react";
import type { LangCode } from "./languages";

type Vars = Record<string, string | number>;
interface Ctx {
  lang: LangCode;
  t: (key: string, vars?: Vars) => string;
}

const I18nCtx = createContext<Ctx>({ lang: "so", t: (k) => k });

export function useI18n() {
  return useContext(I18nCtx);
}

export function I18nProvider({ lang, dict, children }: { lang: LangCode; dict: Record<string, string>; children: React.ReactNode }) {
  const t = useCallback(
    (key: string, vars?: Vars) => {
      let s = dict[key] ?? key;
      if (vars) for (const k of Object.keys(vars)) s = s.split(`{${k}}`).join(String(vars[k]));
      return s;
    },
    [dict]
  );
  const value = useMemo(() => ({ lang, t }), [lang, t]);
  return <I18nCtx.Provider value={value}>{children}</I18nCtx.Provider>;
}
