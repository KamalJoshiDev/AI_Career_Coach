"use server";

import { db } from "@/lib/prisma";
import { clerkClient } from "@clerk/nextjs/server";
import { getCurrentUser } from "@/lib/current-user";
import { getAiUsage } from "@/lib/rate-limit";

export async function getAccount() {
  const user = await getCurrentUser();
  const usage = await getAiUsage(user.id);

  return {
    name: user.name,
    email: user.email,
    emailReminders: user.emailReminders,
    createdAt: user.createdAt,
    usage,
  };
}

export async function setEmailReminders(enabled) {
  const user = await getCurrentUser();

  await db.user.update({
    where: { id: user.id },
    data: { emailReminders: !!enabled },
  });
  return { emailReminders: !!enabled };
}

// Permanently deletes everything stored about the user, then the login itself
export async function deleteAccount(confirmation) {
  const user = await getCurrentUser();

  if (confirmation !== "DELETE") {
    throw new Error('Type DELETE to confirm');
  }

  // Assessments, resumes and cover letters have no cascade rule, so remove them first.
  // Applications, answers, the learning plan and AI usage cascade with the user.
  await db.$transaction([
    db.assessment.deleteMany({ where: { userId: user.id } }),
    db.resume.deleteMany({ where: { userId: user.id } }),
    db.coverLetter.deleteMany({ where: { userId: user.id } }),
    db.user.delete({ where: { id: user.id } }),
  ]);

  try {
    const client = await clerkClient();
    await client.users.deleteUser(user.clerkUserId);
  } catch (error) {
    console.error("Could not delete the Clerk user:", error.message);
    throw new Error(
      "Your data was deleted, but we could not remove your login. Delete it from the sign-in menu (Manage account)."
    );
  }

  return { success: true };
}
