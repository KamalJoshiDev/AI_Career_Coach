import { getResume, getResumes } from "@/actions/resume";
import { requireOnboarding } from "@/lib/require-onboarding";
import ResumeBuilder from "./_components/resume-builder";

export default async function ResumePage({ searchParams }) {
  await requireOnboarding();

  const { id, new: isNew } = await searchParams;
  const resumes = await getResumes();

  // ?new=1 -> blank resume; ?id=... -> that resume; otherwise the latest one
  let resume = null;
  if (!isNew) {
    const selectedId = resumes.find((r) => r.id === id)?.id ?? resumes[0]?.id;
    if (selectedId) resume = await getResume(selectedId);
  }

  return (
    <div className="container mx-auto py-6">
      <ResumeBuilder
        key={resume?.id ?? "new"}
        resumes={resumes}
        resume={resume}
      />
    </div>
  );
}
