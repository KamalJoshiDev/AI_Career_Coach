"use server";

import { db } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { model } from "@/lib/gemini";
import { checkAiLimit } from "@/lib/rate-limit";
import { coverLetterPrompt } from "@/lib/cover-letter-prompt";
import { coverLetterSchema } from "@/app/lib/schema";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/current-user";


export async function generateCoverLetter(rawData) {
  let data = rawData;
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) throw new Error("User not found");
  if (!user.industry) throw new Error("Please complete your profile first");

  const input = coverLetterSchema.safeParse(data);
  if (!input.success) throw new Error("Please fill in all the fields");
  data = input.data;

  await checkAiLimit(user.id);

  const prompt = coverLetterPrompt(user, data);

  try {
    const result = await model.generateContent(prompt);
    const content = result.response.text().trim();

    const coverLetter = await db.coverLetter.create({
      data: {
        content,
        jobDescription: data.jobDescription,
        companyName: data.companyName,
        jobTitle: data.jobTitle,
        status: "completed",
        userId: user.id,
      },
    });

    return coverLetter;
  } catch (error) {
    console.error("Error generating cover letter:", error.message);
    throw new Error("Failed to generate cover letter");
  }
}

export async function getCoverLetters() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) throw new Error("User not found");

  return await db.coverLetter.findMany({
    where: {
      userId: user.id,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}

export async function getCoverLetter(id) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) throw new Error("User not found");

  return await db.coverLetter.findUnique({
    where: {
      id,
      userId: user.id,
    },
  });
}

export async function deleteCoverLetter(id) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) throw new Error("User not found");

  return await db.coverLetter.delete({
    where: {
      id,
      userId: user.id,
    },
  });
}

export async function updateCoverLetter(id, content) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) throw new Error("User not found");

  if (typeof content !== "string" || !content.trim() || content.length > 20_000) {
    throw new Error("Invalid cover letter content");
  }

  // updateMany so the userId check is part of the query (only your own letters)
  const { count } = await db.coverLetter.updateMany({
    where: { id, userId: user.id },
    data: { content, status: "completed" },
  });
  if (count === 0) throw new Error("Cover letter not found");

  revalidatePath(`/ai-cover-letter/${id}`);
  return { success: true };
}

// Saves a letter that was streamed to the browser (see /api/cover-letter/stream)
export async function saveGeneratedCoverLetter({ content, ...input }) {
  const user = await getCurrentUser();

  const parsed = coverLetterSchema.safeParse(input);
  if (!parsed.success) throw new Error("Please fill in all the fields");
  if (typeof content !== "string" || content.trim().length < 50 || content.length > 20_000) {
    throw new Error("The generated letter is not valid");
  }

  return await db.coverLetter.create({
    data: {
      content: content.trim(),
      jobDescription: parsed.data.jobDescription,
      companyName: parsed.data.companyName,
      jobTitle: parsed.data.jobTitle,
      status: "completed",
      userId: user.id,
    },
  });
}
