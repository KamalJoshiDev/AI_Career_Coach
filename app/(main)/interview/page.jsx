import { requireOnboarding } from "@/lib/require-onboarding";
import { getAssessments } from "@/actions/interview";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/page-header";
import StatsCards from "./_components/stats-cards";
import PerformanceChart from "./_components/performace-chart";
import QuizList from "./_components/quiz-list";

export default async function InterviewPrepPage() {
  await requireOnboarding();
  const assessments = await getAssessments();

  return (
    <div>
      <PageHeader
        eyebrow="Practice"
        title="Interview Preparation"
        description="Technical and behavioral quizzes built for your industry and skills. Every quiz is scored and explained."
      >
        <Link href="/interview/practice">
          <Button variant="outline">Practice open answers</Button>
        </Link>
      </PageHeader>
      <div className="space-y-6">
        <StatsCards assessments={assessments} />
        <PerformanceChart assessments={assessments} />
        <QuizList assessments={assessments} />
      </div>
    </div>
  );
}
