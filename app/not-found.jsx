import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="relative flex min-h-[100vh] flex-col items-center justify-center px-4 text-center">
      <p className="eyebrow reveal">Error 404</p>
      <h1 className="reveal delay-1 mt-4 font-display text-8xl font-medium text-primary md:text-9xl">
        404
      </h1>
      <h2 className="reveal delay-2 mt-4 font-display text-3xl font-medium">
        This page took a different career path
      </h2>
      <p className="reveal delay-3 mb-8 mt-3 max-w-md text-muted-foreground">
        The page you&apos;re looking for doesn&apos;t exist or has been moved.
      </p>
      <Link href="/" className="reveal delay-4">
        <Button size="lg">Return home</Button>
      </Link>
    </div>
  );
}
