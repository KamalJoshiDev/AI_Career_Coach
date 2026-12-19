import { requireOnboarding } from "@/lib/require-onboarding";
import { getApplications, getApplicationLinks } from "@/actions/applications";
import PageHeader from "@/components/page-header";
import ApplicationBoard from "./_components/application-board";

export default async function ApplicationsPage() {
  await requireOnboarding();
  const [applications, links] = await Promise.all([
    getApplications(),
    getApplicationLinks(),
  ]);

  return (
    <div>
      <PageHeader
        eyebrow="Job search"
        title="Applications"
        description="Keep every job in one place. Drag a card between columns as it moves forward, and attach the resume and cover letter you used."
      />
      <ApplicationBoard initialApplications={applications} links={links} />
    </div>
  );
}
