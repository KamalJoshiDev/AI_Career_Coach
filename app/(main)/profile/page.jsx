import { redirect } from "next/navigation";
import { industries } from "@/data/industries";
import OnboardingForm from "../onboarding/_components/onboarding-form";
import { getUserProfile } from "@/actions/user";

export default async function ProfilePage() {
  const profile = await getUserProfile();

  // Not onboarded yet: send them through onboarding first
  if (!profile.isOnboarded) {
    redirect("/onboarding");
  }

  return (
    <main>
      <OnboardingForm industries={industries} initialData={profile} />
    </main>
  );
}
