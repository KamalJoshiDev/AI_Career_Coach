import { db } from "@/lib/prisma";
import { inngest } from "./client";

const DAY = 24 * 60 * 60 * 1000;
const escapeHtml = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

async function sendEmail({ to, name }) {
  const appUrl = (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/$/, "");
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.REMINDER_FROM_EMAIL || "Career Coach <onboarding@resend.dev>",
      to,
      subject: "Time for a quick practice round?",
      html: `<p>Hi ${escapeHtml(name || "there")},</p>
        <p>It has been about a week since your last practice. A 10-question quiz takes five minutes.</p>
        <p><a href="${appUrl}/interview/mock">Start a quiz</a></p>
        <p style="color:#777;font-size:12px">You can turn these reminders off any time on your <a href="${appUrl}/account">account page</a>.</p>`,
    }),
  });
  if (!response.ok) throw new Error(`Resend responded with ${response.status}`);
}

// Daily check: remind people who have not practiced for 6+ days (at most weekly)
export const sendPracticeReminders = inngest.createFunction(
  { id: "send-practice-reminders", name: "Send practice reminders" },
  { cron: "0 9 * * *" }, // every day at 09:00 UTC
  async ({ step }) => {
    if (!process.env.RESEND_API_KEY) {
      return { skipped: "RESEND_API_KEY is not set" };
    }

    const now = Date.now();
    const users = await step.run("Find users to remind", async () =>
      db.user.findMany({
        where: {
          emailReminders: true,
          industry: { not: null },
          createdAt: { lt: new Date(now - 3 * DAY) },
          OR: [{ lastReminderAt: null }, { lastReminderAt: { lt: new Date(now - 7 * DAY) } }],
          assessments: { none: { createdAt: { gte: new Date(now - 6 * DAY) } } },
          answerAttempts: { none: { createdAt: { gte: new Date(now - 6 * DAY) } } },
        },
        select: { id: true, email: true, name: true },
        take: 200,
      })
    );

    let sent = 0;
    for (const user of users) {
      try {
        await step.run(`Email ${user.id}`, async () => {
          await sendEmail({ to: user.email, name: user.name });
          await db.user.update({ where: { id: user.id }, data: { lastReminderAt: new Date() } });
        });
        sent++;
      } catch (error) {
        console.error(`Reminder failed for ${user.id}:`, error.message);
      }
    }
    return { candidates: users.length, sent };
  }
);
