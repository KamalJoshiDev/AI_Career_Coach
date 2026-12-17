import { requireOnboarding } from "@/lib/require-onboarding";
import { getCoverLetters } from "@/actions/cover-letter";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/page-header";
import CoverLetterList from "./_components/cover-letter-list";

export default async function CoverLetterPage() {
  await requireOnboarding();
  const coverLetters = await getCoverLetters();

  return (
    <div>
      <PageHeader
        eyebrow="Documents"
        title="My Cover Letters"
        description="A tailored letter for every application. Edit, copy or download them any time."
      >
        <Link href="/ai-cover-letter/new">
          <Button>
            <Plus className="h-4 w-4" />
            Create new
          </Button>
        </Link>
      </PageHeader>

      <CoverLetterList coverLetters={coverLetters} />
    </div>
  );
}
