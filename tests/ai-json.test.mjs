import { test } from "node:test";
import assert from "node:assert/strict";
import {
  extractJson,
  generateValidatedJson,
  insightsSchema,
  quizSchema,
  atsSchema,
} from "../lib/ai-json.js";

test("extractJson handles fences and surrounding text", () => {
  assert.deepEqual(extractJson('```json\n{"a":1}\n```'), { a: 1 });
  assert.deepEqual(extractJson('Sure! Here it is: {"a":1} Hope it helps'), { a: 1 });
  assert.throws(() => extractJson("no json here"));
});

const insights = {
  salaryRanges: [{ role: "Dev", min: "10", max: 20, median: 15, location: "US" }],
  growthRate: 5,
  demandLevel: "high",
  topSkills: ["a"],
  marketOutlook: "POSITIVE",
  keyTrends: ["t"],
  recommendedSkills: ["s"],
};

test("insightsSchema normalises casing and numbers", () => {
  const parsed = insightsSchema.parse(insights);
  assert.equal(parsed.demandLevel, "High");
  assert.equal(parsed.marketOutlook, "Positive");
  assert.equal(parsed.salaryRanges[0].min, 10);
});

test("insightsSchema rejects missing fields", () => {
  const { topSkills, ...rest } = insights;
  assert.throws(() => insightsSchema.parse(rest));
});

test("quizSchema requires the correct answer to be an option", () => {
  const ok = { questions: [{ question: "q", options: ["a", "b"], correctAnswer: "a" }] };
  assert.equal(quizSchema.parse(ok).questions[0].explanation, "");
  const bad = { questions: [{ question: "q", options: ["a", "b"], correctAnswer: "c" }] };
  assert.throws(() => quizSchema.parse(bad));
});

test("atsSchema limits the score to 0-100", () => {
  assert.equal(atsSchema.parse({ score: 80 }).improvements.length, 0);
  assert.throws(() => atsSchema.parse({ score: 120 }));
});

test("generateValidatedJson retries once on an invalid reply", async () => {
  const replies = ["not json", '{"score": 70}'];
  let calls = 0;
  const result = await generateValidatedJson(async () => replies[calls++], "p", atsSchema);
  assert.equal(result.score, 70);
  assert.equal(calls, 2);
});

test("generateValidatedJson gives up after the retry", async () => {
  await assert.rejects(
    generateValidatedJson(async () => "nope", "p", atsSchema),
    /invalid reply/
  );
});
