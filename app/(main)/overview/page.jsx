import Link from "next/link";
import {
  Briefcase,
  FileText,
  Flame,
  MessageSquareText,
  Target,
  Trophy,
} from "lucide-react";
import { requireOnboarding } from "@/lib/require-onboarding";
import { getOverview } from "@/actions/overview";
import PageHeader from "@/components/page-header";
import StatCard from "@/components/stat-card";
import CtaButton from "@/components/cta-button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import ScoreTrend from "./_components/score-trend";

const STAGES = [
  { id: "saved", label: "Saved", color: "bg-sky" },
  { id: "applied", label: "Applied", color: "bg-butter" },
  { id: "interview", label: "Interview", color: "bg-peach" },
  { id: "offer", label: "Offer", color: "bg-mint" },
  { id: "rejected", label: "Rejected", color: "bg-muted" },
];

const pct = (v) => (v == null ? "-" : `${Math.round(v)}%`);

export default async function OverviewPage() {
  await requireOnboarding();
  const o = await getOverview();
  const firstName = o.name?.split(" ")[0];

  return (
    <div>
      <PageHeader
        eyebrow="Your progress"
        title={firstName ? `Welcome back, ${firstName}` : "Welcome back"}
        description="Everything about your job search in one place."
      />

      {/* Next best action */}
      <Card className="reveal delay-1 mb-6 flex flex-col items-start justify-between gap-4 bg-peach p-6 text-ink sm:flex-row sm:items-center">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em]">Next best step</p>
          <p className="mt-1 font-display text-2xl font-medium">{o.next.text}</p>
        </div>
        <CtaButton href={o.next.href} tone="dark" size="sm">
          Go
        </CtaButton>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard index={0} label="Practice streak" value={`${o.streak} ${o.streak === 1 ? "day" : "days"}`} hint="Days in a row with a quiz or answer" icon={Flame} />
        <StatCard index={1} label="Quiz average" value={pct(o.quizAverage)} hint={`${o.quizCount} quizzes taken`} icon={Trophy} />
        <StatCard index={2} label="Best ATS score" value={o.atsScore == null ? "-" : Math.round(o.atsScore)} hint={`${o.resumeCount} ${o.resumeCount === 1 ? "resume" : "resumes"}`} icon={FileText} />
        <StatCard index={3} label="Answer average" value={pct(o.answerAverage)} hint={`${o.answerCount} written answers`} icon={MessageSquareText} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card className="reveal delay-3 lg:col-span-2">
          <CardHeader>
            <CardTitle className="font-display text-2xl font-medium">Quiz scores</CardTitle>
            <CardDescription>Your last 10 quizzes</CardDescription>
          </CardHeader>
          <CardContent>
            {o.recentScores.length > 1 ? (
              <ScoreTrend data={o.recentScores} />
            ) : (
              <p className="rounded-2xl border border-dashed py-12 text-center text-sm text-muted-foreground">
                Take at least two quizzes to see your trend.
              </p>
            )}
          </CardContent>
        </Card>

        <Card className="reveal delay-4">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-display text-2xl font-medium">
              <Briefcase className="h-5 w-5" /> Applications
            </CardTitle>
            <CardDescription>
              {o.applicationCount} tracked, {o.openApplications} still open
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {STAGES.map((s) => (
              <div key={s.id} className="flex items-center gap-3 text-sm">
                <span className={`h-2.5 w-2.5 rounded-full ${s.color}`} />
                <span className="flex-1">{s.label}</span>
                <span className="font-mono text-xs text-muted-foreground">{o.byStatus[s.id] ?? 0}</span>
              </div>
            ))}
            <Link href="/applications" className="inline-block pt-2 text-sm font-medium text-primary hover:underline">
              Open the board
            </Link>
          </CardContent>
        </Card>
      </div>

      <Card className="reveal delay-5 mt-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-display text-2xl font-medium">
            <Target className="h-5 w-5" /> AI requests this hour
          </CardTitle>
          <CardDescription>
            {o.usage.used} of {o.usage.limit} used. The count resets as older requests pass the one-hour mark.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Progress value={(o.usage.used / o.usage.limit) * 100} />
        </CardContent>
      </Card>
    </div>
  );
}
