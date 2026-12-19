import { cache } from "react";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/prisma";

// Signed-in database user, or an error. Shared by the server actions.
async function load(include) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
    ...(include && { include }),
  });
  if (!user) throw new Error("User not found");

  return user;
}

// Without `include`, repeated calls in one request share a single query.
const loadPlain = cache(() => load());
export function getCurrentUser(include) {
  return include ? load(include) : loadPlain();
}
