import { SettingsApp } from "@/features/settings/SettingsApp";

export default async function Page({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  return <SettingsApp section={section} />;
}
