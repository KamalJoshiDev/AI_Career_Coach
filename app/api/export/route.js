import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/prisma";

// Download everything stored about the signed-in user as one JSON file
export async function GET() {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await db.user.findUnique({
    where: { clerkUserId: userId },
    include: {
      assessments: true,
      resumes: true,
      coverLetter: true,
      applications: true,
      answerAttempts: true,
      learningPlan: true,
    },
  });
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  const { clerkUserId, ...profile } = user; // internal login id is not part of the export
  void clerkUserId;

  return new NextResponse(
    JSON.stringify({ exportedAt: new Date().toISOString(), ...profile }, null, 2),
    {
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": 'attachment; filename="career-coach-data.json"',
        "Cache-Control": "no-store",
      },
    }
  );
}
