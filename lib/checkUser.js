import { cache } from "react";
import { auth, currentUser } from "@clerk/nextjs/server";
import { db } from "./prisma";

export const checkUser = cache(async () => {
  // Fast path: the session already holds the id, so a known user needs one
  // database query and no network call to Clerk.
  const { userId } = await auth();
  if (!userId) return null;

  const existing = await db.user.findUnique({ where: { clerkUserId: userId } });
  if (existing) return existing;

  // New user: only now fetch the profile from Clerk to create the row.
  const user = await currentUser();

  if (!user) {
    return null;
  }

  try {
    const loggedInUser = await db.user.findUnique({
      where: {
        clerkUserId: user.id,
      },
    });

    if (loggedInUser) {
      return loggedInUser;
    }

    const email = user.emailAddresses[0]?.emailAddress;
    if (!email) return null;

    // Fall back to the email when the user has no first/last name
    const name =
      [user.firstName, user.lastName].filter(Boolean).join(" ") || email;

    const newUser = await db.user.create({
      data: {
        clerkUserId: user.id,
        name,
        imageUrl: user.imageUrl,
        email,
      },
    });

    return newUser;
  } catch (error) {
    console.log(error.message);
  }
});
