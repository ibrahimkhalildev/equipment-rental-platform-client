"use client";

import * as React from "react";
import Link from "next/link";
import { AlertTriangle, Home, RotateCcw } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "cn";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    console.error("Rentora runtime error:", error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F5F5F8] px-4 py-16 dark:bg-[#0E0A21]">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 text-center shadow-lg">
        <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-[#301078]/10 text-[#301078] dark:bg-[#A7F000]/15 dark:text-[#A7F000]">
          <AlertTriangle className="size-7" />
        </div>
        <h1 className="mt-5 font-heading text-2xl font-bold text-foreground">
          Something interrupted this view
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          We couldn&apos;t load the requested equipment data right now. Try refreshing
          this section or return to the Rentora homepage.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-2.5 sm:flex-row">
          <Button variant="lime" onClick={() => reset()}>
            <RotateCcw className="size-4" />
            Try Again
          </Button>
          <Link
            href="/"
            className={cn(buttonVariants({ variant: "outline-purple" }))}
          >
            <Home className="size-4" />
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
