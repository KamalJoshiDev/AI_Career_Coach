import { z } from "zod";

// Pure helpers (no imports from the app) so they are easy to unit test.

const capitalize = (value) =>
  typeof value === "string" && value.length
    ? value.charAt(0).toUpperCase() + value.slice(1).toLowerCase()
    : value;

export const insightsSchema = z.object({
  salaryRanges: z
    .array(
      z.object({
        role: z.string(),
        min: z.coerce.number(),
        max: z.coerce.number(),
        median: z.coerce.number(),
        location: z.string().optional().default(""),
      })
    )
    .min(1),
  growthRate: z.coerce.number(),
  demandLevel: z.preprocess(capitalize, z.enum(["High", "Medium", "Low"])),
  topSkills: z.array(z.string()).min(1),
  marketOutlook: z.preprocess(
    capitalize,
    z.enum(["Positive", "Neutral", "Negative"])
  ),
  keyTrends: z.array(z.string()).min(1),
  recommendedSkills: z.array(z.string()).min(1),
});

export const quizSchema = z.object({
  questions: z
    .array(
      z
        .object({
          question: z.string().min(1),
          options: z.array(z.string()).min(2).max(6),
          correctAnswer: z.string().min(1),
          explanation: z.string().optional().default(""),
        })
        .refine((q) => q.options.includes(q.correctAnswer), {
          message: "correctAnswer must be one of the options",
        })
    )
    .min(1)
    .max(20),
});

export const atsSchema = z.object({
  score: z.coerce.number().min(0).max(100),
  strengths: z.array(z.string()).default([]),
  improvements: z.array(z.string()).default([]),
  missingKeywords: z.array(z.string()).default([]),
});

// Models sometimes wrap JSON in ```json fences or add a sentence around it
export function extractJson(text) {
  const cleaned = String(text ?? "")
    .replace(/```(?:json)?\n?/g, "")
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start === -1 || end <= start) {
      throw new Error("AI reply did not contain JSON");
    }
    return JSON.parse(cleaned.slice(start, end + 1));
  }
}

// Calls `generate(prompt)` (returns text), parses and validates the reply, and
// retries once when the reply is not valid.
export async function generateValidatedJson(generate, prompt, schema, retries = 1) {
  let lastError;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const text = await generate(prompt);
      return schema.parse(extractJson(text));
    } catch (error) {
      lastError = error;
    }
  }
  throw new Error(`AI returned an invalid reply: ${lastError.message}`);
}

// ---------- Schemas for the career tools ----------

const stringList = z.array(z.string()).default([]);

export const tailorSchema = z.object({
  content: z.string().min(50),
  changes: stringList,
  keywordsAdded: stringList,
});

export const openQuestionSchema = z.object({
  question: z.string().min(10),
});

export const answerFeedbackSchema = z.object({
  score: z.coerce.number().min(0).max(100),
  strengths: stringList,
  improvements: stringList,
  betterAnswer: z.string().default(""),
});

export const planSchema = z.object({
  summary: z.string().default(""),
  weeks: z
    .array(
      z.object({
        week: z.coerce.number().int().min(1).max(12),
        focus: z.string(),
        tasks: z.array(z.string()).min(1),
        resources: stringList,
      })
    )
    .min(1)
    .max(8),
});

export const linkedinSchema = z.object({
  headlines: z.array(z.string()).min(1).max(5),
  about: z.string().min(20),
  improvements: stringList,
  keywords: stringList,
});

export const negotiationSchema = z.object({
  targetRange: z.string(),
  talkingPoints: z.array(z.string()).min(1),
  script: z.string().min(20),
  counterOfferEmail: z.string().min(20),
});

const importEntry = z.object({
  title: z.string().default(""),
  organization: z.string().default(""),
  startDate: z.string().default(""),
  endDate: z.string().default(""),
  description: z.string().default(""),
  current: z.boolean().default(false),
});

export const importedResumeSchema = z.object({
  contactInfo: z
    .object({
      email: z.string().default(""),
      mobile: z.string().default(""),
      linkedin: z.string().default(""),
      twitter: z.string().default(""),
    })
    .default({}),
  summary: z.string().default(""),
  skills: z.string().default(""),
  experience: z.array(importEntry).default([]),
  education: z.array(importEntry).default([]),
  projects: z.array(importEntry).default([]),
});
