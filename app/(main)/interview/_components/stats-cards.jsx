import { Brain, Target, Trophy } from "lucide-react";
import StatCard from "@/components/stat-card";

export default function StatsCards({ assessments }) {
  const getAverageScore = () => {
    if (!assessments?.length) return 0;
    const total = assessments.reduce(
      (sum, assessment) => sum + assessment.quizScore,
      0
    );
    return (total / assessments.length).toFixed(1);
  };

  const getLatestAssessment = () => {
    if (!assessments?.length) return null;
    return assessments[0];
  };

  const getTotalQuestions = () => {
    if (!assessments?.length) return 0;
    return assessments.reduce(
      (sum, assessment) => sum + assessment.questions.length,
      0
    );
  };

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <StatCard
        index={0}
        label="Average score"
        value={`${getAverageScore()}%`}
        hint="Across all quizzes"
        icon={Trophy}
      />
      <StatCard
        index={1}
        label="Questions practiced"
        value={getTotalQuestions()}
        hint="Total questions answered"
        icon={Brain}
      />
      <StatCard
        index={2}
        label="Latest score"
        value={`${getLatestAssessment()?.quizScore.toFixed(1) || 0}%`}
        hint="Most recent quiz"
        icon={Target}
      />
    </div>
  );
}
