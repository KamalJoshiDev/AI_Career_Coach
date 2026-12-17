import { test } from "node:test";
import assert from "node:assert/strict";

process.env.CLERK_SECRET_KEY = "sk_test_unit";
const { signQuiz, verifyQuiz } = await import("../lib/quiz-token.js");

const questions = [
  { question: "a", options: ["1", "2"], correctAnswer: "1", explanation: "e" },
  { question: "b", options: ["x", "y"], correctAnswer: "y", explanation: "" },
];
const roundTrip = (v) => JSON.parse(JSON.stringify(v));

test("accepts an untouched quiz", () => {
  const token = signQuiz("u1", "Technical", questions);
  assert.equal(verifyQuiz("u1", "Technical", roundTrip(questions), token), true);
});

test("rejects another user, another category and changed answers", () => {
  const token = signQuiz("u1", "Technical", questions);
  assert.equal(verifyQuiz("u2", "Technical", questions, token), false);
  assert.equal(verifyQuiz("u1", "Behavioral", questions, token), false);

  const changed = roundTrip(questions);
  changed[0].correctAnswer = "2";
  assert.equal(verifyQuiz("u1", "Technical", changed, token), false);
});

test("rejects forged and expired tokens", () => {
  const token = signQuiz("u1", "Technical", questions);
  assert.equal(verifyQuiz("u1", "Technical", questions, "123.abc"), false);
  assert.equal(verifyQuiz("u1", "Technical", questions, undefined), false);

  const old = Date.now() - 3 * 60 * 60 * 1000;
  assert.equal(
    verifyQuiz("u1", "Technical", questions, `${old}.${token.split(".")[1]}`),
    false
  );
});
