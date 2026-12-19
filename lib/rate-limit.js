import { db } from "@/lib/prisma";

// Every AI call a user makes is recorded; a user may make LIMIT calls per hour.
const LIMIT = Number(process.env.AI_HOURLY_LIMIT) || 20;
const HOUR = 60 * 60 * 1000;

export async function checkAiLimit(userId) {
  const since = new Date(Date.now() - HOUR);

  const used = await db.aiUsage.count({
    where: { userId, createdAt: { gte: since } },
  });

  if (used >= LIMIT) {
    throw new Error(
      `You have reached the limit of ${LIMIT} AI requests per hour. Please try again later.`
    );
  }

  await db.aiUsage.create({ data: { userId } });

  // Housekeeping: forget usage older than a day (cheap, indexed)
  if (Math.random() < 0.05) {
    await db.aiUsage.deleteMany({
      where: { createdAt: { lt: new Date(Date.now() - 24 * HOUR) } },
    });
  }
}

// How many AI requests the user has used in the last hour (for the usage meter)
export async function getAiUsage(userId) {
  const used = await db.aiUsage.count({
    where: { userId, createdAt: { gte: new Date(Date.now() - HOUR) } },
  });
  return { used, limit: LIMIT };
}
