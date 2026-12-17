import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { notFound } from "next/navigation";
import { getCoverLetter } from "@/actions/cover-letter";
import { requireOnboarding } from "@/lib/require-onboarding";
import CoverLetterPreview from "../_components/cover-letter-preview";

export default async function EditCoverLetterPage({ params }) {
  const { id } = await params;
  await requireOnboarding();
  const coverLetter = await getCoverLetter(id);
  if (!coverLetter) notFound();

  return (
    <div className="container mx-auto py-6">
      <div className="flex flex-col space-y-2">
        <Link href="/ai-cover-letter">
          <Button variant="link" className="gap-2 pl-0">
            <ArrowLeft className="h-4 w-4" />
            Back to Cover Letters
          </Button>
        </Link>

        <h1 className="text-6xl font-bold gradient-title mb-6">
          {coverLetter?.jobTitle} at {coverLetter?.companyName}
        </h1>
      </div>

      <CoverLetterPreview
        id={coverLetter.id}
        content={coverLetter.content}
        title={`cover-letter-${coverLetter.companyName}`}
      />
    </div>
  );
}
