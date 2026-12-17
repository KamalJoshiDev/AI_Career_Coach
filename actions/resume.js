"use server";

import { db } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { model, generateJson } from "@/lib/gemini";
import { atsSchema } from "@/lib/ai-json";
import { checkAiLimit } from "@/lib/rate-limit";
import { revalidatePath } from "next/cache";
import { resumeSchema } from "@/app/lib/schema";


const MAX_RESUMES = 10;

async function getCurrentUser() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });
  if (!user) throw new Error("User not found");

  return user;
}

export async function saveResume({ id, name, content, formData }) {
  const user = await getCurrentUser();

  if (typeof content !== "string" || content.length > 100_000) {
    throw new Error("Invalid resume content");
  }
  const resumeName =
    typeof name === "string" && name.trim() ? name.trim().slice(0, 60) : "My Resume";

  // Form fields are saved too, so the form can be restored next time
  const parsedForm = formData ? resumeSchema.safeParse(formData) : null;
  if (formData && !parsedForm.success) {
    throw new Error("Invalid resume data");
  }
  const form = parsedForm ? parsedForm.data : undefined;

  try {
    let resume;

    if (id) {
      // updateMany keeps the userId check inside the query (own resumes only)
      const { count } = await db.resume.updateMany({
        where: { id, userId: user.id },
        data: { name: resumeName, content, ...(form && { formData: form }) },
      });
      if (count === 0) throw new Error("Resume not found");
      resume = await db.resume.findUnique({ where: { id } });
    } else {
      const total = await db.resume.count({ where: { userId: user.id } });
      if (total >= MAX_RESUMES) {
        throw new Error(`You can have up to ${MAX_RESUMES} resumes`);
      }
      resume = await db.resume.create({
        data: { userId: user.id, name: resumeName, content, formData: form },
      });
    }

    revalidatePath("/resume");
    return resume;
  } catch (error) {
    console.error("Error saving resume:", error);
    throw new Error(error.message || "Failed to save resume");
  }
}

export async function getResumes() {
  const user = await getCurrentUser();

  return await db.resume.findMany({
    where: { userId: user.id },
    select: { id: true, name: true, atsScore: true, updatedAt: true },
    orderBy: { updatedAt: "desc" },
  });
}

export async function getResume(id) {
  const user = await getCurrentUser();

  return await db.resume.findFirst({
    where: { id, userId: user.id },
  });
}

export async function deleteResume(id) {
  const user = await getCurrentUser();

  const { count } = await db.resume.deleteMany({
    where: { id, userId: user.id },
  });
  if (count === 0) throw new Error("Resume not found");

  revalidatePath("/resume");
  return { success: true };
}

export async function scoreResume({ id, content, jobDescription }) {
  const user = await getCurrentUser();

  if (typeof content !== "string" || content.trim().length < 50) {
    throw new Error("Add some content to your resume first");
  }

  await checkAiLimit(user.id);

  const job =
    typeof jobDescription === "string" && jobDescription.trim()
      ? jobDescription.trim().slice(0, 8000)
      : null;

  const prompt = `
    You are an Applicant Tracking System (ATS) and an expert resume reviewer.
    Review this resume for a ${user.industry ?? "general"} professional${
    job ? " applying to the job described below" : ""
  }.

    Resume (markdown):
    """
    ${content.slice(0, 20000)}
    """
    ${job ? `\n    Job description:\n    """\n    ${job}\n    """\n` : ""}
    Score how well the resume would pass an ATS and impress a recruiter
    (clear structure, relevant keywords, measurable achievements, action verbs, length).
    Return ONLY this JSON, no other text:
    {
      "score": number between 0 and 100,
      "strengths": ["short point", "..."],
      "improvements": ["specific, actionable point", "..."],
      "missingKeywords": ["keyword", "..."]
    }
    Give 3-5 items for strengths and improvements.${
      job ? "" : ' Use an empty array for "missingKeywords".'
    }
  `;

  const result = await generateJson(prompt, atsSchema);

  // Remember the result on the saved resume (own resumes only)
  if (id) {
    await db.resume.updateMany({
      where: { id, userId: user.id },
      data: { atsScore: result.score, feedback: JSON.stringify(result) },
    });
  }

  return result;
}

export async function improveWithAI({ current, type }) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
    include: {
      industryInsight: true,
    },
  });

  if (!user) throw new Error("User not found");

  if (typeof current !== "string" || !current.trim() || current.length > 4000) {
    throw new Error("Invalid description");
  }
  await checkAiLimit(user.id);

  const prompt = `
    As an expert resume writer, improve the following ${type} description for a ${user.industry} professional.
    Make it more impactful, quantifiable, and aligned with industry standards.
    Current content: "${current}"

    Requirements:
    1. Use action verbs
    2. Include metrics and results where possible
    3. Highlight relevant technical skills
    4. Keep it concise but detailed
    5. Focus on achievements over responsibilities
    6. Use industry-specific keywords
    
    Format the response as a single paragraph without any additional text or explanations.
  `;

  try {
    const result = await model.generateContent(prompt);
    const response = result.response;
    const improvedContent = response.text().trim();
    return improvedContent;
  } catch (error) {
    console.error("Error improving content:", error);
    throw new Error("Failed to improve content");
  }
}
