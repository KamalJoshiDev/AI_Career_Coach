"use server";

import { db } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { generateAIInsights } from "@/lib/insights";
import { checkAiLimit } from "@/lib/rate-limit";

const WEEK = 7 * 24 * 60 * 60 * 1000;


export async function getIndustryInsights() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
    include: {
      industryInsight: true,
    },
  });

  if (!user) throw new Error("User not found");

  if (!user.industry) throw new Error("Please complete your profile first");

  // If no insights exist, generate them
  if (!user.industryInsight) {
    await checkAiLimit(user.id);
    const insights = await generateAIInsights(user.industry);

    return await db.industryInsight.create({
      data: {
        industry: user.industry,
        ...insights,
        nextUpdate: new Date(Date.now() + WEEK),
      },
    });
  }

  // The weekly job normally refreshes insights; if it has not run (or failed),
  // refresh here so users never see data that is long out of date.
  if (new Date(user.industryInsight.nextUpdate) < new Date()) {
    try {
      const insights = await generateAIInsights(user.industry);
      return await db.industryInsight.update({
        where: { industry: user.industry },
        data: {
          ...insights,
          lastUpdated: new Date(),
          nextUpdate: new Date(Date.now() + WEEK),
        },
      });
    } catch (error) {
      // Keep showing the old data rather than failing the page
      console.error("Could not refresh stale insights:", error.message);
    }
  }

  return user.industryInsight;
}
