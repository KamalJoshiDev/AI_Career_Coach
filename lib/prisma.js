import { PrismaClient } from "@prisma/client";

// Neon suspends idle databases, so the first connection can be slow.
// Allow more time than Prisma's defaults (values already in the URL win).
function databaseUrl() {
  if (!process.env.DATABASE_URL) return undefined;

  const url = new URL(process.env.DATABASE_URL);
  for (const key of ["connect_timeout", "pool_timeout"]) {
    if (!url.searchParams.has(key)) url.searchParams.set(key, "30");
  }
  // Neon's "-pooler" host is PgBouncer: tell Prisma, and allow more
  // connections than the small default (values already in the URL win).
  if (url.hostname.includes("-pooler")) {
    if (!url.searchParams.has("pgbouncer")) url.searchParams.set("pgbouncer", "true");
    if (!url.searchParams.has("connection_limit")) {
      url.searchParams.set("connection_limit", "15");
    }
  }
  return url.toString();
}

export const db =
  globalThis.prisma || new PrismaClient({ datasourceUrl: databaseUrl() });

if (process.env.NODE_ENV !== "production") {
  globalThis.prisma = db;
}

// globalThis.prisma: This global variable ensures that the Prisma client instance is
// reused across hot reloads during development. Without this, each time your application
// reloads, a new instance of the Prisma client would be created, potentially leading
// to connection issues.
