import { test } from "node:test";
import assert from "node:assert/strict";
import { findSkillGaps } from "../lib/skill-gap.js";
import { activityStreak, average, nextBestAction } from "../lib/progress.js";

test("findSkillGaps ignores case and duplicates", () => {
  const { missing, matched } = findSkillGaps(
    ["JavaScript", " react "],
    ["javascript", "React", "TypeScript", "typescript", "SQL", ""]
  );
  assert.deepEqual(matched, ["javascript", "React"]);
  assert.deepEqual(missing, ["TypeScript", "SQL"]);
});

test("activityStreak counts consecutive days", () => {
  const now = new Date(2026, 11, 18, 10);
  const d = (days) => new Date(2026, 11, 18 - days, 15);
  assert.equal(activityStreak([d(0), d(1), d(2), d(4)], now), 3);
  // nothing today yet: yesterday still counts
  assert.equal(activityStreak([d(1), d(2)], now), 2);
  assert.equal(activityStreak([d(3)], now), 0);
  assert.equal(activityStreak([], now), 0);
});

test("average handles an empty list", () => {
  assert.equal(average([]), null);
  assert.equal(average([50, 100]), 75);
});

test("nextBestAction follows the user's progress", () => {
  const base = { hasResume: true, atsScore: 85, quizCount: 3, daysSinceQuiz: 1, applicationCount: 2, openApplications: 1 };
  assert.equal(nextBestAction({ ...base, hasResume: false }).href, "/resume");
  assert.match(nextBestAction({ ...base, atsScore: 60 }).text, /below 70/);
  assert.equal(nextBestAction({ ...base, quizCount: 0 }).href, "/interview/mock");
  assert.equal(nextBestAction({ ...base, daysSinceQuiz: 7 }).href, "/interview/mock");
  assert.equal(nextBestAction({ ...base, applicationCount: 0 }).href, "/applications");
  assert.equal(nextBestAction({ ...base, openApplications: 0 }).href, "/interview/practice");
});
