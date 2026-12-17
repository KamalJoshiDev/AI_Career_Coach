import { db } from "@/lib/prisma";
import { inngest } from "./client";
import { generateAIInsights } from "@/lib/insights";

const WEEK = 7 * 24 * 60 * 60 * 1000;

export const generateIndustryInsights = inngest.createFunction(
  { id: "generate-industry-insights", name: "Generate Industry Insights" },
  { cron: "0 0 * * 0" }, // Run every Sunday at midnight (UTC)
  async ({ step }) => {
    const industries = await step.run("Fetch industries", async () => {
      return await db.industryInsight.findMany({
        select: { industry: true },
      });
    });

    const failed = [];

    // One industry failing (bad AI reply, quota, ...) must not stop the others
    for (const { industry } of industries) {
      try {
        await step.run(`Update ${industry} insights`, async () => {
          const insights = await generateAIInsights(industry);

          await db.industryInsight.update({
            where: { industry },
            data: {
              ...insights,
              lastUpdated: new Date(),
              nextUpdate: new Date(Date.now() + WEEK),
            },
          });
        });
      } catch (error) {
        console.error(`Insights update failed for ${industry}:`, error.message);
        failed.push(industry);
      }
    }

    // Only mark the run as failed when nothing could be updated
    if (industries.length > 0 && failed.length === industries.length) {
      throw new Error("Could not update insights for any industry");
    }

    return { updated: industries.length - failed.length, failed };
  }
);
