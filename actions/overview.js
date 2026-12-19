"use server";

import { db } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/current-user";
import { getAiUsage } from "@/lib/rate-limit";
import { activityStreak, average, nextBestAction } from "@/lib/progress";

const OPEN = ["saved", "applied", "interview"];

export async function getOverview() {
  const user = await getCurrentUser();

  const [assessments, attempts, resumes, applications, usage] = await Promise.all([
    db.assessment.findMany({
      where: { userId: user.id },
      select: { quizScore: true, createdAt: true },
      orderBy: { createdAt: "asc" },
    }),
    db.answerAttempt.findMany({
      where: { userId: user.id },
      select: { score: true, createdAt: true },
      orderBy: { createdAt: "asc" },
    }),
    db.resume.findMany({
      where: { userId: user.id },
      select: { atsScore: true },
    }),
    db.jobApplication.groupBy({
      by: ["status"],
      where: { userId: user.id },
      _count: { _all: true },
    }),
    getAiUsage(user.id),
  ]);

  const byStatus = Object.fromEntries(applications.map((a) => [a.status, a._count._all]));
  const applicationCount = Object.values(byStatus).reduce((a, b) => a + b, 0);
  const openApplications = OPEN.reduce((sum, s) => sum + (byStatus[s] ?? 0), 0);

  const scores = resumes.map((r) => r.atsScore).filter((s) => s != null);
  const atsScore = scores.length ? Math.max(...scores) : null;

  const lastQuiz = assessments.at(-1)?.createdAt;
  const daysSinceQuiz = lastQuiz
    ? Math.floor((Date.now() - new Date(lastQuiz).getTime()) / (24 * 60 * 60 * 1000))
    : null;

  return {
    name: user.name,
    quizCount: assessments.length,
    quizAverage: average(assessments.map((a) => a.quizScore)),
    recentScores: assessments.slice(-10).map((a) => ({
      date: a.createdAt.toISOString(),
      score: Math.round(a.quizScore),
    })),
    answerCount: attempts.length,
    answerAverage: average(attempts.map((a) => a.score)),
    streak: activityStreak([
      ...assessments.map((a) => a.createdAt),
      ...attempts.map((a) => a.createdAt),
    ]),
    resumeCount: resumes.length,
    atsScore,
    byStatus,
    applicationCount,
    openApplications,
    usage,
    next: nextBestAction({
      hasResume: resumes.length > 0,
      atsScore,
      quizCount: assessments.length,
      daysSinceQuiz,
      applicationCount,
      openApplications,
    }),
  };
}
