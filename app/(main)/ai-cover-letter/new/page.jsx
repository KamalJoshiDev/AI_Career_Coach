import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/page-header";
import { requireOnboarding } from "@/lib/require-onboarding";
import CoverLetterGenerator from "../_components/cover-letter-generator";

export default async function NewCoverLetterPage() {
  await requireOnboarding();

  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/ai-cover-letter">
        <Button variant="ghost" className="mb-4 gap-2 pl-2 text-muted-foreground">
          <ArrowLeft className="h-4 w-4" />
          Back to cover letters
        </Button>
      </Link>

      <PageHeader
        eyebrow="Documents"
        title="Create a cover letter"
        description="Paste the job details and get a letter written around your skills and experience."
      />

      <CoverLetterGenerator />
    </div>
  );
}
