"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/features/auth/AuthProvider";
import { useI18n } from "@/i18n/I18nProvider";
import { ChatView } from "@/features/chat/components/ChatView";
import { getBrowserClient } from "@/lib/supabase/client";
import type { Project } from "../types";

export function ProjectChat({ id }: { id: string }) {
  const { t } = useI18n();
  const { user, ready } = useAuth();
  const [project, setProject] = useState<Project | null>(null);
  const [missing, setMissing] = useState(false);
  const userId = user?.id;

  useEffect(() => {
    if (!userId) return;
    getBrowserClient()
      .from("projects")
      .select("id,name,description,instructions")
      .eq("id", id)
      .maybeSingle()
      .then(({ data }) => (data ? setProject(data as Project) : setMissing(true)));
  }, [userId, id]);

  if (ready && !user) {
    return (
      <div className="p-6 text-sm">
        <Link href="/login" className="underline underline-offset-4">{t("Gal")}</Link> {t("si aad mashruucan u aragto.")}
      </div>
    );
  }
  if (!project) {
    return <div className="p-6 text-sm text-[var(--muted)]">{missing ? t("Mashruuca lama helin.") : t("Waa la soo rarayaa...")}</div>;
  }
  return <ChatView project={project} />;
}
