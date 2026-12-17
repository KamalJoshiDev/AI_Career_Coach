"use server";

import { db } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { generateAIInsights } from "@/lib/insights";
import { checkAiLimit } from "@/lib/rate-limit";
import { industries } from "@/data/industries";
import { profileUpdateSchema } from "@/app/lib/schema";

const slugify = (value) => value.toLowerCase().replace(/ /g, "-");

// Industry values are stored as "<industry id>-<specialization slug>"
const VALID_INDUSTRIES = new Set(
  industries.flatMap((ind) =>
    ind.subIndustries.map((sub) => `${ind.id}-${slugify(sub)}`)
  )
);

export async function updateUser(rawData) {
  let data = rawData;
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) throw new Error("User not found");

  const parsed = profileUpdateSchema.safeParse(data);
  if (!parsed.success || !VALID_INDUSTRIES.has(parsed.data.industry)) {
    throw new Error("Invalid profile data");
  }
  data = parsed.data;

  try {
    // Generate insights outside any transaction: the AI call can be slow
    let industryInsight = await db.industryInsight.findUnique({
      where: { industry: data.industry },
    });

    if (!industryInsight) {
      await checkAiLimit(user.id);
      const insights = await generateAIInsights(data.industry);

      industryInsight = await db.industryInsight.upsert({
        where: { industry: data.industry },
        update: {},
        create: {
          industry: data.industry,
          ...insights,
          nextUpdate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        },
      });
    }

    const updatedUser = await db.user.update({
      where: { id: user.id },
      data: {
        industry: data.industry,
        experience: data.experience,
        bio: data.bio,
        skills: data.skills,
      },
    });

    revalidatePath("/");
    return { success: true, updatedUser, industryInsight };
  } catch (error) {
    console.error("Error updating user and industry:", error.message);
    // Show the rate-limit message as it is; hide other internal errors
    throw new Error(
      error.message?.startsWith("You have reached")
        ? error.message
        : "Failed to update profile"
    );
  }
}

export async function getUserOnboardingStatus() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
  });

  if (!user) throw new Error("User not found");

  try {
    const user = await db.user.findUnique({
      where: {
        clerkUserId: userId,
      },
      select: {
        industry: true,
      },
    });

    return {
      isOnboarded: !!user?.industry,
    };
  } catch (error) {
    console.error("Error checking onboarding status:", error);
    throw new Error("Failed to check onboarding status");
  }
}

// Current profile, used to pre-fill the "Edit profile" form
export async function getUserProfile() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
    select: { industry: true, experience: true, bio: true, skills: true },
  });

  if (!user) throw new Error("User not found");

  // Split "tech-software-development" back into the industry and specialization
  let industry = "";
  let subIndustry = "";
  for (const ind of industries) {
    const sub = ind.subIndustries.find(
      (s) => `${ind.id}-${slugify(s)}` === user.industry
    );
    if (sub) {
      industry = ind.id;
      subIndustry = sub;
      break;
    }
  }

  return {
    isOnboarded: !!user.industry,
    industry,
    subIndustry,
    experience: user.experience ?? 0,
    bio: user.bio ?? "",
    skills: (user.skills ?? []).join(", "),
  };
}
