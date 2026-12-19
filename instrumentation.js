// Runs once when the Next.js server starts
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { assertEnv } = await import("./lib/env");
    assertEnv();
  }
}

// Called by Next.js for every unhandled server error. Logs one JSON line and,
// when ERROR_WEBHOOK_URL is set (Slack, Discord, Better Stack...), posts it there.
// Only the message and route are sent, never headers, cookies or user data.
export async function onRequestError(error, request, context) {
  const report = {
    time: new Date().toISOString(),
    message: error?.message ?? String(error),
    digest: error?.digest,
    method: request?.method,
    path: request?.path,
    routeType: context?.routeType,
    routePath: context?.routePath,
  };

  console.error("[server-error]", JSON.stringify(report));

  const url = process.env.ERROR_WEBHOOK_URL;
  if (!url) return;

  try {
    await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text: `Career Coach error: ${report.message} (${report.method} ${report.path})`,
        ...report,
      }),
    });
  } catch {
    // never let reporting break the request
  }
}
