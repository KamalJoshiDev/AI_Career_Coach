import { serve } from "inngest/next";

import { inngest } from "@/lib/inngest/client";
import { generateIndustryInsights } from "@/lib/inngest/function";
import { sendPracticeReminders } from "@/lib/inngest/reminders";

export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: [generateIndustryInsights, sendPracticeReminders],
});
