import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/page-header";
import { requireOnboarding } from "@/lib/require-onboarding";
import { getAnswerAttempts } from "@/actions/interview";
import AnswerPractice from "./_components/answer-practice";

export default async function PracticePage() {
  await requireOnboarding();
  const attempts = await getAnswerAttempts();

  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/interview">
        <Button variant="ghost" className="mb-4 gap-2 pl-2 text-muted-foreground">
          <ArrowLeft className="h-4 w-4" />
          Back to interview preparation
        </Button>
      </Link>

      <PageHeader
        eyebrow="Practice"
        title="Answer in your own words"
        description="Get an open question, write (or dictate) your answer and receive a score, feedback and a stronger version."
      />

      <AnswerPractice attempts={attempts} />
    </div>
  );
}
