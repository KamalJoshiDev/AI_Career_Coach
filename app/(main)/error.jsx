"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function Error({ error, reset }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center text-center gap-4 py-24 px-4">
      <h1 className="text-4xl font-bold gradient-title">Something went wrong</h1>
      <p className="text-muted-foreground max-w-md">
        We could not load this page. This can happen when the database is waking
        up after being idle. Please try again.
      </p>
      {process.env.NODE_ENV === "development" && error?.message && (
        <pre className="max-w-xl whitespace-pre-wrap rounded-2xl border bg-card p-4 text-left font-mono text-xs text-muted-foreground">
          {error.message}
        </pre>
      )}
      <Button onClick={() => reset()}>Try again</Button>
    </div>
  );
}
