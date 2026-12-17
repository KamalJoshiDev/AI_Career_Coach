import { redirect } from "next/navigation";
import { getUserOnboardingStatus } from "@/actions/user";

// Use at the top of pages that need the profile (industry, skills) to be filled in
export async function requireOnboarding() {
  const { isOnboarded } = await getUserOnboardingStatus();
  if (!isOnboarded) redirect("/onboarding");
}
