import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/page-header";
import { requireOnboarding } from "@/lib/require-onboarding";
import Quiz from "../_components/quiz";

export default async function MockInterviewPage() {
  await requireOnboarding();

  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/interview">
        <Button variant="ghost" className="mb-4 gap-2 pl-2 text-muted-foreground">
          <ArrowLeft className="h-4 w-4" />
          Back to interview preparation
        </Button>
      </Link>

      <PageHeader
        eyebrow="Mock interview"
        title="Test yourself"
        description="Industry-specific questions with instant explanations."
      />

      <Quiz />
    </div>
  );
}
