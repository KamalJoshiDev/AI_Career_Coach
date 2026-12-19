import { requireOnboarding } from "@/lib/require-onboarding";
import { getGrowthData } from "@/actions/growth";
import PageHeader from "@/components/page-header";
import GrowthTabs from "./_components/growth-tabs";

export default async function GrowthPage() {
  await requireOnboarding();
  const data = await getGrowthData();

  return (
    <div>
      <PageHeader
        eyebrow="Level up"
        title="Growth tools"
        description="Close your skill gaps, polish your LinkedIn profile and prepare for the salary conversation."
      />
      <GrowthTabs data={data} />
    </div>
  );
}
