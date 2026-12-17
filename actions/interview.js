"use server";

import { db } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { model, generateJson } from "@/lib/gemini";
import { quizSchema } from "@/lib/ai-json";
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
