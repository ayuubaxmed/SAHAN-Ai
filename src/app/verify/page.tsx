import { redirect } from "next/navigation";
import { Onboarding } from "@/features/auth/components/Onboarding";
import { getAuthBoot } from "@/lib/boot";

export default async function VerifyPage() {
  const { user } = await getAuthBoot();
  if (!user) redirect("/login");
  if (user.termsAccepted && user.verified) redirect("/");
  return <Onboarding email={user.email} github={user.provider === "github"} needTerms={!user.termsAccepted} needEmail={!user.verified} />;
}
