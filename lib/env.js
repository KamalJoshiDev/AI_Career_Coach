const REQUIRED = [
  "DATABASE_URL",
  "NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY",
  "CLERK_SECRET_KEY",
  "GEMINI_API_KEY",
];

export function missingEnv(env = process.env) {
  return REQUIRED.filter((name) => !env[name]);
}

export function assertEnv(env = process.env) {
  const missing = missingEnv(env);
  if (missing.length === 0) return;

  const message =
    `Missing environment variables: ${missing.join(", ")}. ` +
    "Add them to your .env file (see the README).";

  // Don't fail the build step, only a running production server
  if (env.NODE_ENV === "production" && env.NEXT_PHASE !== "phase-production-build") {
    throw new Error(message);
  }
  console.warn(`\n⚠️  ${message}\n`);
}
