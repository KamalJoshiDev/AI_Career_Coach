"use client";

import { CheckCircle2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CardContent, CardFooter } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

export default function QuizResult({
  result,
  hideStartNew = false,
  onStartNew,
}) {
  if (!result) return null;

  const correct = result.questions.filter((q) => q.isCorrect).length;

  return (
    <div className="mx-auto">
      <CardContent className="space-y-8 p-0 sm:p-2">
        {/* Score overview */}
        <div className="space-y-3 text-center">
          <p className="eyebrow">{result.category} quiz result</p>
          <h3 className="font-display text-7xl font-medium text-primary">
            {result.quizScore.toFixed(0)}
            <span className="text-3xl text-muted-foreground">%</span>
          </h3>
          <p className="font-mono text-xs text-muted-foreground">
            {correct} of {result.questions.length} correct
          </p>
          <Progress value={result.quizScore} className="mx-auto w-full max-w-sm" />
        </div>

        {/* Improvement tip */}
        {result.improvementTip && (
          <div className="rounded-xl border border-primary/30 bg-primary/5 p-4">
            <p className="eyebrow mb-1">Improvement tip</p>
            <p className="text-sm text-muted-foreground">
              {result.improvementTip}
            </p>
          </div>
        )}

        {/* Questions review */}
        <div className="space-y-3">
          <h3 className="font-display text-xl font-medium">Question review</h3>
          {result.questions.map((q, index) => (
            <div key={index} className="space-y-3 rounded-xl border bg-background/30 p-4">
              <div className="flex items-start justify-between gap-3">
                <p className="font-medium">
                  <span className="mr-2 font-mono text-xs text-muted-foreground">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {q.question}
                </p>
                {q.isCorrect ? (
                  <CheckCircle2 className="h-5 w-5 flex-shrink-0 text-emerald-400" />
                ) : (
                  <XCircle className="h-5 w-5 flex-shrink-0 text-rose-500" />
                )}
              </div>
              <div className="space-y-1 text-sm">
                <p className="text-muted-foreground">
                  Your answer: <span className="text-foreground">{q.userAnswer}</span>
                </p>
                {!q.isCorrect && (
                  <p className="text-muted-foreground">
                    Correct answer:{" "}
                    <span className="text-emerald-400">{q.answer}</span>
                  </p>
                )}
              </div>
              <div className="rounded-lg bg-muted/60 p-3 text-sm">
                <p className="eyebrow mb-1">Explanation</p>
                <p className="text-muted-foreground">{q.explanation}</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>

      {!hideStartNew && (
        <CardFooter className="p-0 pt-6 sm:p-2 sm:pt-6">
          <Button onClick={onStartNew} className="w-full">
            Start new quiz
          </Button>
        </CardFooter>
      )}
    </div>
  );
}
