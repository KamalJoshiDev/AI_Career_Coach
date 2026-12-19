"use server";

import { db } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { model, generateJson } from "@/lib/gemini";
import {
  atsSchema,
  tailorSchema,
  importedResumeSchema,
  generateValidatedJson,
} from "@/lib/ai-json";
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

// ---------- Tailor a resume to a job description ----------

export async function tailorResume({ content, jobDescription }) {
  const user = await getCurrentUser();

  if (typeof content !== "string" || content.trim().length < 50) {
    throw new Error("Add some content to your resume first");
  }
  if (typeof jobDescription !== "string" || jobDescription.trim().length < 40) {
    throw new Error("Paste the job description first");
  }

  await checkAiLimit(user.id);

  return await generateJson(
    `You are an expert resume writer. Tailor the resume below to the job description.

    Resume (markdown):
    """
    ${content.slice(0, 20000)}
    """

    Job description:
    """
    ${jobDescription.trim().slice(0, 8000)}
    """

    Rules:
    - Keep it truthful. NEVER invent employers, job titles, dates, degrees, numbers or skills that are not in the resume.
    - You may reword, reorder and emphasise what is already there, and use the job's keywords where they honestly apply.
    - Keep the same markdown structure and headings.

    Return ONLY this JSON:
    {
      "content": "the full tailored resume in markdown",
      "changes": ["short description of each important change"],
      "keywordsAdded": ["keyword from the job description that you worked in"]
    }`,
    tailorSchema
  );
}

// ---------- Import a resume from a PDF ----------

const MAX_PDF_BYTES = 4 * 1024 * 1024;
const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

export async function importResumeFromPdf(formData) {
  const user = await getCurrentUser();

  const file = formData?.get("file");
  if (!file || typeof file === "string" || typeof file.arrayBuffer !== "function") {
    throw new Error("Choose a PDF file");
  }
  if (file.type !== "application/pdf") throw new Error("Only PDF files are supported");
  if (file.size > MAX_PDF_BYTES) throw new Error("The PDF must be smaller than 4 MB");

  await checkAiLimit(user.id);

  const data = Buffer.from(await file.arrayBuffer()).toString("base64");
  const instructions = `Extract the resume in this PDF into JSON. Return ONLY this JSON:
    {
      "contactInfo": { "email": "", "mobile": "", "linkedin": "", "twitter": "" },
      "summary": "professional summary",
      "skills": "comma separated skills",
      "experience": [ { "title": "", "organization": "", "startDate": "Mon YYYY", "endDate": "Mon YYYY", "description": "", "current": false } ],
      "education": [ same entry shape, title = degree, organization = school ],
      "projects": [ same entry shape ]
    }
    Use "Mon YYYY" dates (for example "Jan 2022"). Set "current": true and leave endDate empty for a present job.
    Copy the text faithfully. Do not invent anything. Use empty strings for missing values.`;

  const parsed = await generateValidatedJson(
    async () =>
      (
        await model.generateContent([
          { inlineData: { mimeType: "application/pdf", data } },
          { text: instructions },
        ])
      ).response.text(),
    instructions,
    importedResumeSchema
  );

  // Tidy the entries so they pass the resume form's own checks
  const tidy = (entries) =>
    entries
      .filter((e) => e.title || e.organization)
      .slice(0, 15)
      .map((e) => {
        const current = e.current || !e.endDate;
        return {
          title: (e.title || e.organization).slice(0, 150),
          organization: (e.organization || e.title).slice(0, 150),
          startDate: e.startDate || "N/A",
          endDate: current ? "" : e.endDate,
          description: (e.description || "-").slice(0, 3000),
          current,
        };
      });

  return {
    contactInfo: {
      email: emailOk(parsed.contactInfo.email) ? parsed.contactInfo.email : "",
      mobile: parsed.contactInfo.mobile.slice(0, 40),
      linkedin: parsed.contactInfo.linkedin.slice(0, 200),
      twitter: parsed.contactInfo.twitter.slice(0, 200),
    },
    summary: parsed.summary.slice(0, 3000),
    skills: parsed.skills.slice(0, 1000),
    experience: tidy(parsed.experience),
    education: tidy(parsed.education),
    projects: tidy(parsed.projects),
  };
}
