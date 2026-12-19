"use server";

import { db } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/current-user";
import { checkAiLimit } from "@/lib/rate-limit";
import { generateJson } from "@/lib/gemini";
import { findSkillGaps } from "@/lib/skill-gap";
import { planSchema, linkedinSchema, negotiationSchema } from "@/lib/ai-json";

async function userWithInsight() {
  const user = await getCurrentUser({ industryInsight: true, learningPlan: true });
  if (!user.industry) throw new Error("Please complete your profile first");
  return user;
}

function wantedSkills(insight) {
  return [...(insight?.topSkills ?? []), ...(insight?.recommendedSkills ?? [])];
}

export async function getGrowthData() {
  const user = await userWithInsight();
  const gaps = findSkillGaps(user.skills, wantedSkills(user.industryInsight));

  return {
    industry: user.industry,
    skills: user.skills,
    missing: gaps.missing,
    matched: gaps.matched,
    plan: user.learningPlan
      ? { ...user.learningPlan.plan, gaps: user.learningPlan.gaps, createdAt: user.learningPlan.updatedAt }
      : null,
  };
}

export async function generateLearningPlan() {
  const user = await userWithInsight();
  const { missing } = findSkillGaps(user.skills, wantedSkills(user.industryInsight));

  if (missing.length === 0) {
    throw new Error("You already cover the skills your industry asks for. Nothing to plan.");
  }
  const gaps = missing.slice(0, 6);

  await checkAiLimit(user.id);

  const plan = await generateJson(
    `Create a practical 4-week learning plan for a ${user.industry} professional with ${
      user.experience ?? 0
    } years of experience.
    Skills they already have: ${user.skills.join(", ") || "not listed"}.
    Skills to learn: ${gaps.join(", ")}.

    Rules:
    - Week 1 to 4, each with a clear focus, 3-5 concrete tasks and 1-3 resources.
    - Resources must be well-known free ones, given by name only (for example "MDN Web Docs", "freeCodeCamp", "official documentation"). Do NOT write URLs.
    - Tasks should be small and doable in about 5 hours a week.

    Return ONLY this JSON:
    {
      "summary": "one or two sentences",
      "weeks": [ { "week": 1, "focus": "string", "tasks": ["string"], "resources": ["string"] } ]
    }`,
    planSchema
  );

  await db.learningPlan.upsert({
    where: { userId: user.id },
    update: { gaps, plan },
    create: { userId: user.id, gaps, plan },
  });

  revalidatePath("/growth");
  return { ...plan, gaps, createdAt: new Date() };
}

export async function reviewLinkedIn({ headline, about, targetRole }) {
  const user = await userWithInsight();

  if (typeof about !== "string" || about.trim().length < 40) {
    throw new Error("Paste your About section (at least a few sentences)");
  }
  if (about.length > 2600) throw new Error("The About section is too long (2600 characters max)");
  const head = typeof headline === "string" ? headline.trim().slice(0, 220) : "";
  const role = typeof targetRole === "string" ? targetRole.trim().slice(0, 100) : "";

  await checkAiLimit(user.id);

  return await generateJson(
    `You are a LinkedIn profile coach for ${user.industry} professionals.
    Current headline: "${head || "(none)"}"
    Current About section: """${about.trim()}"""
    ${role ? `Target role: ${role}` : ""}

    Rules: stay truthful, do not invent achievements or employers, write in first person, keep the About under 2000 characters.
    Return ONLY this JSON:
    {
      "headlines": ["3 stronger headline options, each under 220 characters"],
      "about": "the rewritten About section",
      "improvements": ["specific change you made or the user should make"],
      "keywords": ["searchable keywords recruiters use for this role"]
    }`,
    linkedinSchema
  );
}

export async function salaryNegotiation({ role, offer, location, years }) {
  const user = await userWithInsight();

  const cleanRole = typeof role === "string" ? role.trim().slice(0, 100) : "";
  const cleanOffer = typeof offer === "string" ? offer.trim().slice(0, 40) : "";
  const cleanLocation = typeof location === "string" ? location.trim().slice(0, 80) : "";
  const exp = Number.isFinite(Number(years)) ? Math.max(0, Math.min(50, Number(years))) : user.experience ?? 0;

  if (!cleanRole) throw new Error("Enter the role you were offered");
  if (!cleanOffer) throw new Error("Enter the offered salary");

  await checkAiLimit(user.id);

  const ranges = (user.industryInsight?.salaryRanges ?? []).slice(0, 12);

  return await generateJson(
    `Help a candidate negotiate a job offer.
    Role: ${cleanRole}${cleanLocation ? ` in ${cleanLocation}` : ""}
    Years of experience: ${exp}
    Offer received: ${cleanOffer}
    Industry: ${user.industry}
    Salary data for this industry (JSON, may be rough): ${JSON.stringify(ranges)}

    Be honest that the data is an estimate. Be polite and professional, never aggressive.
    Return ONLY this JSON:
    {
      "targetRange": "a realistic range to aim for, with one sentence of reasoning",
      "talkingPoints": ["3-5 points the candidate can make"],
      "script": "what to say in a live conversation, in first person, under 150 words",
      "counterOfferEmail": "a short professional counter-offer email, under 180 words"
    }`,
    negotiationSchema
  );
}
