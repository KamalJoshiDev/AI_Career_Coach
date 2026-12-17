import { createHmac, timingSafeEqual } from "crypto";

// A quiz is generated on the server and handed to the browser together with a
// signature. When the result is saved, the server checks the signature, so the
// browser cannot change the questions or correct answers, and the score is
// always computed by the server.

const MAX_AGE_MS = 2 * 60 * 60 * 1000; // a quiz must be submitted within 2 hours

function secret() {
  const key = process.env.CLERK_SECRET_KEY;
  if (!key) throw new Error("Server secret is not configured");
  return key;
}

function canonical(userId, issuedAt, category, questions) {
  return JSON.stringify([
    userId,
    issuedAt,
    category,
    questions.map((q) => [q.question, q.options, q.correctAnswer, q.explanation]),
  ]);
}

function sign(userId, issuedAt, category, questions) {
  return createHmac("sha256", secret())
    .update(canonical(userId, issuedAt, category, questions))
    .digest("hex");
}

export function signQuiz(userId, category, questions) {
  const issuedAt = Date.now();
  return `${issuedAt}.${sign(userId, issuedAt, category, questions)}`;
}

export function verifyQuiz(userId, category, questions, token) {
  if (typeof token !== "string" || !Array.isArray(questions)) return false;

  const [issuedAtRaw, signature = ""] = token.split(".");
  const issuedAt = Number(issuedAtRaw);
  if (!Number.isFinite(issuedAt) || Date.now() - issuedAt > MAX_AGE_MS) {
    return false;
  }

  const expected = Buffer.from(sign(userId, issuedAt, category, questions));
  const actual = Buffer.from(signature);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}
