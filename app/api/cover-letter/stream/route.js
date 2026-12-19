import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/prisma";
import { checkAiLimit } from "@/lib/rate-limit";
import { streamContent } from "@/lib/gemini";
import { coverLetterPrompt } from "@/lib/cover-letter-prompt";
import { coverLetterSchema } from "@/app/lib/schema";

// Streams a cover letter as plain text while the AI writes it
export async function POST(request) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await db.user.findUnique({ where: { clerkUserId: userId } });
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });
  if (!user.industry) {
    return NextResponse.json({ error: "Please complete your profile first" }, { status: 400 });
  }

  const body = await request.json().catch(() => null);
  const parsed = coverLetterSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please fill in all the fields" }, { status: 400 });
  }

  try {
    await checkAiLimit(user.id);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 429 });
  }

  const encoder = new TextEncoder();
  const generator = streamContent(coverLetterPrompt(user, parsed.data));

  // Wait for the first chunk so a failure can still be reported as a normal error
  let first;
  try {
    first = await generator.next();
  } catch (error) {
    console.error("Cover letter stream failed:", error.message);
    return NextResponse.json({ error: "Failed to generate cover letter" }, { status: 502 });
  }

  const stream = new ReadableStream({
    async start(controller) {
      try {
        if (!first.done) controller.enqueue(encoder.encode(first.value));
        if (!first.done) {
          for await (const text of generator) controller.enqueue(encoder.encode(text));
        }
        controller.close();
      } catch (error) {
        console.error("Cover letter stream broke:", error.message);
        controller.error(error);
      }
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });
}
