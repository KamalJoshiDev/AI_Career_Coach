"use server";

import { db } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/current-user";
import { applicationSchema, APPLICATION_STATUSES } from "@/app/lib/schema";

const MAX_APPLICATIONS = 200;

// Only keep links to resumes / cover letters that belong to this user
async function ownedLinks(user, data) {
  const links = { coverLetterId: null, resumeId: null };

  if (data.coverLetterId) {
    const found = await db.coverLetter.findFirst({
      where: { id: data.coverLetterId, userId: user.id },
      select: { id: true },
    });
    links.coverLetterId = found?.id ?? null;
  }
  if (data.resumeId) {
    const found = await db.resume.findFirst({
      where: { id: data.resumeId, userId: user.id },
      select: { id: true },
    });
    links.resumeId = found?.id ?? null;
  }
  return links;
}

export async function getApplications() {
  const user = await getCurrentUser();

  return await db.jobApplication.findMany({
    where: { userId: user.id },
    orderBy: { updatedAt: "desc" },
  });
}

// Resumes and cover letters the user can attach to an application
export async function getApplicationLinks() {
  const user = await getCurrentUser();

  const [resumes, coverLetters] = await Promise.all([
    db.resume.findMany({
      where: { userId: user.id },
      select: { id: true, name: true },
      orderBy: { updatedAt: "desc" },
    }),
    db.coverLetter.findMany({
      where: { userId: user.id },
      select: { id: true, jobTitle: true, companyName: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return { resumes, coverLetters };
}

export async function createApplication(input) {
  const user = await getCurrentUser();

  const parsed = applicationSchema.safeParse(input);
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message || "Invalid application");
  }

  const total = await db.jobApplication.count({ where: { userId: user.id } });
  if (total >= MAX_APPLICATIONS) {
    throw new Error(`You can track up to ${MAX_APPLICATIONS} applications`);
  }

  const data = parsed.data;
  const links = await ownedLinks(user, data);

  const application = await db.jobApplication.create({
    data: {
      userId: user.id,
      company: data.company,
      role: data.role,
      status: data.status,
      jobUrl: data.jobUrl || null,
      notes: data.notes || null,
      ...links,
    },
  });

  revalidatePath("/applications");
  return application;
}

export async function updateApplication(id, patch) {
  const user = await getCurrentUser();

  const data = {};
  if (patch.status !== undefined) {
    if (!APPLICATION_STATUSES.includes(patch.status)) {
      throw new Error("Invalid status");
    }
    data.status = patch.status;
  }
  if (patch.notes !== undefined) {
    if (typeof patch.notes !== "string" || patch.notes.length > 2000) {
      throw new Error("Invalid notes");
    }
    data.notes = patch.notes || null;
  }

  // updateMany keeps the userId check inside the query (own applications only)
  const { count } = await db.jobApplication.updateMany({
    where: { id, userId: user.id },
    data,
  });
  if (count === 0) throw new Error("Application not found");

  revalidatePath("/applications");
  return { success: true };
}

export async function deleteApplication(id) {
  const user = await getCurrentUser();

  const { count } = await db.jobApplication.deleteMany({
    where: { id, userId: user.id },
  });
  if (count === 0) throw new Error("Application not found");

  revalidatePath("/applications");
  return { success: true };
}
