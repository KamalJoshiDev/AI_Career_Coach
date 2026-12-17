"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { generateQuiz, saveQuizResult } from "@/actions/interview";
import QuizResult from "./quiz-result";
import useFetch from "@/hooks/use-fetch";
import { BarLoader } from "react-spinners";
import { Loader2 } from "lucide-react";
import { Progress } from "@/components/ui/progress";

export default function Quiz() {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [showExplanation, setShowExplanation] = useState(false);

  const {
    loading: generatingQuiz,
    fn: generateQuizFn,
    data: quiz,
    setData: setQuiz,
  } = useFetch(generateQuiz);

  // questions + a signature the server checks when the result is saved
  const quizData = quiz?.questions;

  const {
    loading: savingResult,
    fn: saveQuizResultFn,
    data: resultData,
    setData: setResultData,
  } = useFetch(saveQuizResult);

  useEffect(() => {
    if (quizData) {
      setAnswers(new Array(quizData.length).fill(null));
    }
  }, [quizData]);

  const handleAnswer = (answer) => {
    const newAnswers = [...answers];
    newAnswers[currentQuestion] = answer;
    setAnswers(newAnswers);
  };

  const handleNext = () => {
    if (currentQuestion < quizData.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
      setShowExplanation(false);
    } else {
      finishQuiz();
    }
  };

  const finishQuiz = async () => {
    try {
      await saveQuizResultFn(quizData, answers, quiz.token, quiz.category);
      toast.success("Quiz completed!");
    } catch (error) {
      toast.error(error.message || "Failed to save quiz results");
    }
  };

  const startQuiz = (category) => {
    setCurrentQuestion(0);
    setAnswers([]);
    setShowExplanation(false);
    setResultData(null);
    generateQuizFn(category);
  };

  const startNewQuiz = () => {
    // Back to the start screen, to choose a quiz type again
    setCurrentQuestion(0);
    setAnswers([]);
    setShowExplanation(false);
    setResultData(null);
    setQuiz(null);
  };

  if (generatingQuiz) {
    return <BarLoader className="mt-4" width={"100%"} color="gray" />;
  }

  // Show results if quiz is completed
  if (resultData) {
    return (
      <div>
        <QuizResult result={resultData} onStartNew={startNewQuiz} />
      </div>
    );
  }

  if (!quizData) {
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        {[
          {
            type: "Technical",
            title: "Technical quiz",
            text: "10 questions that test what you know about your industry and skills.",
            style: "default",
          },
          {
            type: "Behavioral",
            title: "Behavioral quiz",
            text: "10 workplace situations. Pick the response a great colleague would give.",
            style: "outline",
          },
        ].map((item, i) => (
          <Card
            key={item.type}
            className="reveal flex flex-col justify-between transition-all hover:-translate-y-1 hover:border-primary/50"
            style={{ animationDelay: `${0.1 + i * 0.12}s` }}
          >
            <CardHeader>
              <span className="eyebrow">0{i + 1}</span>
              <CardTitle className="font-display text-2xl font-medium">
                {item.title}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">{item.text}</p>
            </CardContent>
            <CardFooter>
              <Button
                onClick={() => startQuiz(item.type)}
                variant={item.style}
                className="w-full"
              >
                Start {item.type.toLowerCase()} quiz
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    );
  }

  const question = quizData[currentQuestion];

  const progress = ((currentQuestion + 1) / quizData.length) * 100;

  return (
    <Card className="reveal">
      <CardHeader>
        <div className="flex items-center justify-between">
          <span className="eyebrow">{quiz.category} quiz</span>
          <span className="font-mono text-xs text-muted-foreground">
            {currentQuestion + 1} / {quizData.length}
          </span>
        </div>
        <Progress value={progress} className="mt-3" />
      </CardHeader>
      <CardContent className="space-y-6">
        <p className="font-display text-2xl font-medium leading-snug">
          {question.question}
        </p>
        <RadioGroup
          onValueChange={handleAnswer}
          value={answers[currentQuestion]}
          className="space-y-3"
        >
          {question.options.map((option, index) => {
            const selected = answers[currentQuestion] === option;
            return (
              <Label
                key={index}
                htmlFor={`option-${index}`}
                className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 text-sm font-normal leading-snug transition-all hover:border-primary/60 ${
                  selected ? "border-primary bg-primary/10" : "bg-background/30"
                }`}
              >
                <RadioGroupItem value={option} id={`option-${index}`} />
                <span className="font-mono text-xs text-muted-foreground">
                  {String.fromCharCode(65 + index)}
                </span>
                <span>{option}</span>
              </Label>
            );
          })}
        </RadioGroup>

        {showExplanation && (
          <div className="rounded-xl border border-primary/30 bg-primary/5 p-4">
            <p className="eyebrow mb-1">Explanation</p>
            <p className="text-sm text-muted-foreground">
              {question.explanation}
            </p>
          </div>
        )}
      </CardContent>
      <CardFooter className="flex justify-between">
        {!showExplanation && (
          <Button
            onClick={() => setShowExplanation(true)}
            variant="outline"
            disabled={!answers[currentQuestion]}
          >
            Show explanation
          </Button>
        )}
        <Button
          onClick={handleNext}
          disabled={!answers[currentQuestion] || savingResult}
          className="ml-auto"
        >
          {savingResult && <Loader2 className="h-4 w-4 animate-spin" />}
          {currentQuestion < quizData.length - 1
            ? "Next question"
            : "Finish quiz"}
        </Button>
      </CardFooter>
    </Card>
  );
}
