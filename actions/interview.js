"use server";

import { db } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { model, generateJson } from "@/lib/gemini";
import { quizSchema, openQuestionSchema, answerFeedbackSchema } from "@/lib/ai-json";
import { getCurrentUser } from "@/lib/current-user";
import { checkAiLimit } from "@/lib/rate-limit";
import { signQuiz, verifyQuiz } from "@/lib/quiz-token";


const CATEGORIES = ["Technical", "Behavioral"];

function quizPrompt(category, user) {
  const skills = user.skills?.length
    ? ` with expertise in ${user.skills.join(", ")}`
    : "";

  const topic =
    category === "Behavioral"
      ? `Generate 10 behavioral interview questions for a ${user.industry} professional${skills}.
    Each question describes a realistic workplace situation (teamwork, conflict, leadership, deadlines, failure, communication)
    and asks what the candidate should do or say. Give 4 answer options; exactly one is the best, most professional response.`
      : `Generate 10 technical interview questions for a ${user.industry} professional${skills}.
    Each question should be multiple choice with 4 options.`;

  return `
    ${topic}

    Return the response in this JSON format only, no additional text.
    "correctAnswer" must be exactly equal to one of the options:
    {
      "questions": [
        {
          "question": "string",
          "options": ["string", "string", "string", "string"],
          "correctAnswer": "string",
          "explanation": "string"
        }
      ]
    }
  `;
}

export async function generateQuiz(category = "Technical") {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");
  if (!CATEGORIES.includes(category)) throw new Error("Invalid quiz type");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
    select: {
      id: true,
      industry: true,
      skills: true,
    },
  });

  if (!user) throw new Error("User not found");
  if (!user.industry) throw new Error("Please complete your profile first");

  await checkAiLimit(user.id);

  try {
    const { questions } = await generateJson(
      quizPrompt(category, user),
      quizSchema
    );

    // The token lets saveQuizResult verify these questions were not changed
    return {
      questions,
      category,
      token: signQuiz(userId, category, questions),
    };
  } catch (error) {
    console.error("Error generating quiz:", error);
    throw new Error("Failed to generate quiz questions");
  }
}

export async function saveQuizResult(questions, answers, token, category) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) throw new Error("User not found");

  if (!CATEGORIES.includes(category) || !verifyQuiz(userId, category, questions, token)) {
    throw new Error("Invalid or expired quiz. Please start a new quiz.");
  }
  if (
    !Array.isArray(answers) ||
    answers.length !== questions.length ||
    !answers.every((a) => a === null || typeof a === "string")
  ) {
    throw new Error("Invalid answers");
  }

  const questionResults = questions.map((q, index) => ({
    question: q.question,
    answer: q.correctAnswer,
    userAnswer: answers[index],
    isCorrect: q.correctAnswer === answers[index],
    explanation: q.explanation,
  }));

  // The score is calculated here, never taken from the browser
  const score =
    (questionResults.filter((q) => q.isCorrect).length / questions.length) *
    100;

  // Get wrong answers
  const wrongAnswers = questionResults.filter((q) => !q.isCorrect);

  // Only generate improvement tips if there are wrong answers
  let improvementTip = null;
  if (wrongAnswers.length > 0) {
    const wrongQuestionsText = wrongAnswers
      .map(
        (q) =>
          `Question: "${q.question}"\nCorrect Answer: "${q.answer}"\nUser Answer: "${q.userAnswer}"`
      )
      .join("\n\n");

    const improvementPrompt = `
      The user got the following ${user.industry} ${category.toLowerCase()} interview questions wrong:

      ${wrongQuestionsText}

      Based on these mistakes, provide a concise, specific improvement tip.
      Focus on the knowledge gaps revealed by these wrong answers.
      Keep the response under 2 sentences and make it encouraging.
      Don't explicitly mention the mistakes, instead focus on what to learn/practice.
    `;

    try {
      const tipResult = await model.generateContent(improvementPrompt);

      improvementTip = tipResult.response.text().trim();
    } catch (error) {
      console.error("Error generating improvement tip:", error);
      // Continue without improvement tip if generation fails
    }
  }

  try {
    const assessment = await db.assessment.create({
      data: {
        userId: user.id,
        quizScore: score,
        questions: questionResults,
        category,
        improvementTip,
      },
    });

    return assessment;
  } catch (error) {
    console.error("Error saving quiz result:", error);
    throw new Error("Failed to save quiz result");
  }
}

export async function getAssessments() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) throw new Error("User not found");

  try {
    const assessments = await db.assessment.findMany({
      where: {
        userId: user.id,
      },
      orderBy: {
        createdAt: "asc",
      },
    });

    return assessments;
  } catch (error) {
    console.error("Error fetching assessments:", error);
    throw new Error("Failed to fetch assessments");
  }
}

// ---------- Open-ended answer practice ----------

export async function generateOpenQuestion(category = "Behavioral") {
  const user = await getCurrentUser();
  if (!CATEGORIES.includes(category)) throw new Error("Invalid question type");
  if (!user.industry) throw new Error("Please complete your profile first");

  await checkAiLimit(user.id);

  const kind =
    category === "Behavioral"
      ? "a behavioral interview question (for example about teamwork, conflict, failure or leadership)"
      : `a technical interview question that needs a short written explanation${
          user.skills?.length ? `, related to ${user.skills.slice(0, 5).join(", ")}` : ""
        }`;

  const result = await generateJson(
    `Write ${kind} for a ${user.industry} professional with ${
      user.experience ?? 0
    } years of experience.
    The question must be answerable in a few paragraphs, with no multiple choice.
    Return ONLY this JSON: { "question": "string" }`,
    openQuestionSchema
  );

  return { question: result.question, category };
}

export async function scoreAnswer({ question, answer, category }) {
  const user = await getCurrentUser();

  if (!CATEGORIES.includes(category)) throw new Error("Invalid question type");
  if (typeof question !== "string" || question.length < 10 || question.length > 600) {
    throw new Error("Invalid question");
  }
  if (typeof answer !== "string" || answer.trim().length < 30) {
    throw new Error("Write a longer answer (at least a few sentences)");
  }
  if (answer.length > 5000) throw new Error("Answer is too long (5000 characters max)");

  await checkAiLimit(user.id);

  const method =
    category === "Behavioral"
      ? "Judge it with the STAR method (Situation, Task, Action, Result), clarity and specific results."
      : "Judge it on technical accuracy, depth, clarity and use of examples.";

  const feedback = await generateJson(
    `You are a strict but encouraging interviewer for a ${user.industry} role.
    Question: "${question}"
    Candidate answer: """${answer}"""

    ${method}
    Return ONLY this JSON:
    {
      "score": number from 0 to 100,
      "strengths": ["short point", "..."],
      "improvements": ["specific, actionable point", "..."],
      "betterAnswer": "a stronger version of the answer, written in first person, under 180 words"
    }
    Give 2-4 items each for strengths and improvements.`,
    answerFeedbackSchema
  );

  const attempt = await db.answerAttempt.create({
    data: {
      userId: user.id,
      category,
      question,
      answer: answer.trim(),
      score: feedback.score,
      feedback,
    },
  });

  return { id: attempt.id, ...feedback };
}

export async function getAnswerAttempts() {
  const user = await getCurrentUser();

  return await db.answerAttempt.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 20,
  });
}
