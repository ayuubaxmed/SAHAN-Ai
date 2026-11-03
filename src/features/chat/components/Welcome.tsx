"use client";

import { useI18n } from "@/i18n/I18nProvider";
import { TEMPLATES, type Template } from "../templates";
import { Art } from "./Illustrations";

interface Props {
  cards: boolean;
  title?: string;
  name?: string;
  onPick: (t: Template) => void;
}

export function Welcome({ cards, title, name, onPick }: Props) {
  const { t } = useI18n();
  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-center overflow-y-auto px-4 py-8">
      <h1 className="text-center text-2xl font-semibold tracking-tight md:text-3xl">
        {title ?? (name ? t("Soo hadal, {name}", { name }) : t("Soo hadal"))}
      </h1>
      {cards && (
        <div className="mt-8 grid w-full max-w-3xl grid-cols-2 gap-3 lg:grid-cols-4">
          {TEMPLATES.map((tpl) => (
            <button key={tpl.title} disabled={tpl.soon} onClick={() => onPick(tpl)} className="group text-left disabled:cursor-not-allowed disabled:opacity-50">
              <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)] p-2 transition group-enabled:group-hover:border-white/30">
                <Art kind={tpl.art} />
              </div>
              <p className="mt-2 text-center text-sm font-medium">{t(tpl.title)}</p>
              <p className="text-center text-xs text-[var(--muted)]">{tpl.soon ? t("Soo socda") : t(tpl.hint)}</p>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
