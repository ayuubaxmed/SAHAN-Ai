import { ProjectChat } from "@/features/projects/components/ProjectChat";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ProjectChat id={id} />;
}
