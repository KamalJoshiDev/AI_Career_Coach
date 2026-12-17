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
      <Button onClick={() => reset()}>Try again</Button>
    </div>
  );
}
