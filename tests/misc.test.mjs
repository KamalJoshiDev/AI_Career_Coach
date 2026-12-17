import { test } from "node:test";
import assert from "node:assert/strict";
import { missingEnv } from "../lib/env.js";
import { entriesToMarkdown } from "../app/lib/helper.js";
import { profileUpdateSchema, coverLetterSchema } from "../app/lib/schema.js";

test("missingEnv lists the variables that are not set", () => {
  assert.deepEqual(missingEnv({ DATABASE_URL: "x", GEMINI_API_KEY: "y" }), [
    "NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY",
    "CLERK_SECRET_KEY",
  ]);
});

test("entriesToMarkdown formats current and finished entries", () => {
  const md = entriesToMarkdown(
    [
      { title: "Dev", organization: "Acme", startDate: "Jan 2020", current: true, description: "Built things" },
      { title: "QA", organization: "Beta", startDate: "Jan 2018", endDate: "Dec 2019", current: false, description: "Tested" },
    ],
    "Work Experience"
  );
  assert.match(md, /## Work Experience/);
  assert.match(md, /Jan 2020 - Present/);
  assert.match(md, /Jan 2018 - Dec 2019/);
  assert.equal(entriesToMarkdown([], "x"), "");
});

test("profileUpdateSchema checks the profile data", () => {
  assert.ok(profileUpdateSchema.safeParse({ industry: "tech-software-development", experience: 3, skills: ["js"] }).success);
  assert.ok(!profileUpdateSchema.safeParse({ industry: "tech", experience: 99 }).success);
  assert.ok(!profileUpdateSchema.safeParse({ industry: "tech", experience: 1, bio: "x".repeat(501) }).success);
});

test("coverLetterSchema requires all fields", () => {
  assert.ok(!coverLetterSchema.safeParse({ companyName: "A", jobTitle: "" , jobDescription: "d" }).success);
  assert.ok(coverLetterSchema.safeParse({ companyName: "A", jobTitle: "B", jobDescription: "d" }).success);
});
