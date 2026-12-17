"use client";

import { useState } from "react";
import { format } from "date-fns";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import QuizResult from "./quiz-result";

export default function QuizList({ assessments }) {
  const router = useRouter();
  const [selectedQuiz, setSelectedQuiz] = useState(null);

  return (
    <>
      <Card className="reveal delay-3">
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="font-display text-2xl font-medium">
                Recent quizzes
              </CardTitle>
              <CardDescription>
                Review your past quiz performance
              </CardDescription>
            </div>
            <Button onClick={() => router.push("/interview/mock")}>
              Start new quiz
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {!assessments?.length && (
            <p className="rounded-xl border border-dashed py-10 text-center text-sm text-muted-foreground">
              No quizzes yet. Start your first one to see your results here.
            </p>
          )}
          <div className="space-y-3">
            {assessments?.map((assessment, i) => (
              <button
                key={assessment.id}
                type="button"
                className="group flex w-full items-center gap-4 rounded-xl border bg-background/30 p-4 text-left transition-all hover:-translate-y-0.5 hover:border-primary/50"
                onClick={() => setSelectedQuiz(assessment)}
              >
                <div className="grid h-14 w-14 shrink-0 place-items-center rounded-full border border-primary/30 bg-primary/10 font-display text-lg font-medium text-primary">
                  {Math.round(assessment.quizScore)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-lg font-medium">
                      {assessment.category} quiz {i + 1}
                    </span>
                    <span className="font-mono text-[11px] text-muted-foreground">
                      {format(
                        new Date(assessment.createdAt),
                        "MMM dd, yyyy · HH:mm"
                      )}
                    </span>
                  </div>
                  {assessment.improvementTip && (
                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                      {assessment.improvementTip}
                    </p>
                  )}
                </div>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Dialog open={!!selectedQuiz} onOpenChange={() => setSelectedQuiz(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle></DialogTitle>
          </DialogHeader>
          <QuizResult
            result={selectedQuiz}
            hideStartNew
            onStartNew={() => router.push("/interview/mock")}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}
