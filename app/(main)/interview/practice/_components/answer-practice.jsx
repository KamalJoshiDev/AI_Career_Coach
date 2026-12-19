"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { Check, Loader2, Mic, MicOff, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { generateOpenQuestion, scoreAnswer } from "@/actions/interview";

export default function AnswerPractice({ attempts = [] }) {
  const router = useRouter();
  const [category, setCategory] = useState("Behavioral");
  const [question, setQuestion] = useState(null);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [loadingQuestion, setLoadingQuestion] = useState(false);
  const [scoring, setScoring] = useState(false);

  // Dictation with the browser's speech recognition (where available)
  const [canDictate, setCanDictate] = useState(false);
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef(null);

  useEffect(() => {
    setCanDictate(
      typeof window !== "undefined" &&
        !!(window.SpeechRecognition || window.webkitSpeechRecognition)
    );
    return () => recognitionRef.current?.stop();
  }, []);

  const toggleDictation = () => {
    if (listening) {
      recognitionRef.current?.stop();
      return;
    }
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new Recognition();
    recognition.lang = "en-US";
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.onresult = (event) => {
      const text = Array.from(event.results)
        .slice(event.resultIndex)
        .map((r) => r[0].transcript)
        .join(" ");
      setAnswer((prev) => `${prev}${prev && !prev.endsWith(" ") ? " " : ""}${text}`.slice(0, 5000));
    };
    recognition.onend = () => setListening(false);
    recognition.onerror = () => setListening(false);
    recognitionRef.current = recognition;
    recognition.start();
    setListening(true);
  };

  const newQuestion = async (type = category) => {
    setLoadingQuestion(true);
    setFeedback(null);
    setAnswer("");
    try {
      const result = await generateOpenQuestion(type);
      setQuestion(result.question);
      setCategory(result.category);
    } catch (error) {
      toast.error(error.message || "Could not create a question");
    } finally {
      setLoadingQuestion(false);
    }
  };

  const submit = async () => {
    recognitionRef.current?.stop();
    setScoring(true);
    try {
      const result = await scoreAnswer({ question, answer, category });
      setFeedback(result);
      router.refresh();
    } catch (error) {
      toast.error(error.message || "Could not score your answer");
    } finally {
      setScoring(false);
    }
  };

  return (
    <div className="space-y-6">
      {!question ? (
        <Card className="reveal">
          <CardHeader>
            <CardTitle className="font-display text-2xl font-medium">
              Pick a question type
            </CardTitle>
            <CardDescription>
              Each round creates one question for your industry and skills.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 sm:flex-row">
            {["Behavioral", "Technical"].map((type, i) => (
              <Button
                key={type}
                variant={i === 0 ? "default" : "outline"}
                className="w-full"
                disabled={loadingQuestion}
                onClick={() => newQuestion(type)}
              >
                {loadingQuestion && <Loader2 className="h-4 w-4 animate-spin" />}
                {type} question
              </Button>
            ))}
          </CardContent>
        </Card>
      ) : (
        <Card className="reveal">
          <CardHeader>
            <span className="eyebrow">{category} question</span>
            <CardTitle className="font-display text-2xl font-medium leading-snug">
              {question}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              value={answer}
              onChange={(e) => setAnswer(e.target.value.slice(0, 5000))}
              className="min-h-[200px]"
              placeholder={
                category === "Behavioral"
                  ? "Describe the situation, your task, what you did and the result..."
                  : "Explain your answer with an example..."
              }
              disabled={!!feedback}
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[11px] text-muted-foreground">
                {answer.length} / 5000
              </span>
              <div className="flex flex-wrap gap-2">
                {canDictate && !feedback && (
                  <Button type="button" variant="outline" onClick={toggleDictation}>
                    {listening ? (
                      <>
                        <MicOff className="h-4 w-4" /> Stop dictation
                      </>
                    ) : (
                      <>
                        <Mic className="h-4 w-4" /> Dictate
                      </>
                    )}
                  </Button>
                )}
                {!feedback ? (
                  <Button onClick={submit} disabled={scoring || answer.trim().length < 30}>
                    {scoring ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Sparkles className="h-4 w-4" />
                    )}
                    Get feedback
                  </Button>
                ) : (
                  <Button onClick={() => newQuestion(category)} disabled={loadingQuestion}>
                    {loadingQuestion && <Loader2 className="h-4 w-4 animate-spin" />}
                    Next question
                  </Button>
                )}
              </div>
            </div>

            {feedback && (
              <div className="space-y-5 border-t pt-6">
                <div className="space-y-2 text-center">
                  <p className="font-display text-6xl font-medium text-primary">
                    {Math.round(feedback.score)}
                    <span className="text-2xl text-muted-foreground">/100</span>
                  </p>
                  <Progress value={feedback.score} className="mx-auto max-w-sm" />
                </div>

                {[
                  ["What worked", feedback.strengths],
                  ["How to improve", feedback.improvements],
                ].map(
                  ([title, items]) =>
                    items?.length > 0 && (
                      <div key={title}>
                        <p className="eyebrow mb-2">{title}</p>
                        <ul className="space-y-1.5 text-sm text-muted-foreground">
                          {items.map((item, i) => (
                            <li key={i} className="flex gap-2">
                              <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )
                )}

                {feedback.betterAnswer && (
                  <div className="rounded-2xl border border-primary/30 bg-primary/5 p-4">
                    <p className="eyebrow mb-1">A stronger version</p>
                    <p className="whitespace-pre-wrap text-sm text-muted-foreground">
                      {feedback.betterAnswer}
                    </p>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {attempts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="font-display text-2xl font-medium">
              Recent answers
            </CardTitle>
            <CardDescription>Your last practiced answers and scores</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {attempts.map((a) => (
              <div key={a.id} className="flex items-center gap-4 rounded-2xl border bg-background/30 p-4">
                <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-peach font-display text-lg font-medium text-ink">
                  {Math.round(a.score)}
                </div>
                <div className="min-w-0">
                  <p className="line-clamp-1 font-medium">{a.question}</p>
                  <p className="font-mono text-[11px] text-muted-foreground">
                    {a.category} · {format(new Date(a.createdAt), "MMM dd, yyyy")}
                  </p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
