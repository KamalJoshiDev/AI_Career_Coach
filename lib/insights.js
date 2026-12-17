import { generateJson } from "@/lib/gemini";
import { insightsSchema } from "@/lib/ai-json";

// Server-only helper (NOT a server action): it lives in lib/ so it cannot be
// called directly from the browser and burn Gemini quota.
export const INSIGHTS_PROMPT = (industry) => `
          Analyze the current state of the ${industry} industry and provide insights in ONLY the following JSON format without any additional notes or explanations:
          {
            "salaryRanges": [
              { "role": "string", "min": number, "max": number, "median": number, "location": "string" }
            ],
            "growthRate": number,
            "demandLevel": "High" | "Medium" | "Low",
            "topSkills": ["skill1", "skill2"],
            "marketOutlook": "Positive" | "Neutral" | "Negative",
            "keyTrends": ["trend1", "trend2"],
            "recommendedSkills": ["skill1", "skill2"]
          }

          IMPORTANT: Return ONLY the JSON. No additional text, notes, or markdown formatting.
          Include at least 5 common roles for salary ranges.
          Growth rate should be a percentage.
          Include at least 5 skills and trends.
        `;

// Returns validated insights, ready to store in the database
export function generateAIInsights(industry) {
  return generateJson(INSIGHTS_PROMPT(industry), insightsSchema);
}
