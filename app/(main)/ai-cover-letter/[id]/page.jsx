import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { notFound } from "next/navigation";
import { getCoverLetter } from "@/actions/cover-letter";
import PageHeader from "@/components/page-header";
import { requireOnboarding } from "@/lib/require-onboarding";
import CoverLetterPreview from "../_components/cover-letter-preview";

export default async function EditCoverLetterPage({ params }) {
  const { id } = await params;
  await requireOnboarding();
  const coverLetter = await getCoverLetter(id);
  if (!coverLetter) notFound();

  return (
    <div>
      <Link href="/ai-cover-letter">
        <Button variant="ghost" className="mb-4 gap-2 pl-2 text-muted-foreground">
          <ArrowLeft className="h-4 w-4" />
          Back to cover letters
        </Button>
      </Link>

      <PageHeader
        eyebrow="Cover letter"
        title={`${coverLetter.jobTitle} at ${coverLetter.companyName}`}
      />

      <CoverLetterPreview
        id={coverLetter.id}
        content={coverLetter.content}
        title={`cover-letter-${coverLetter.companyName}`}
      />
    </div>
  );
}
