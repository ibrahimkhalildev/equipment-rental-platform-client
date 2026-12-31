import Link from "next/link";
import { ArrowLeft, Search } from "lucide-react";
import { PublicShell } from "@/components/layout/public-shell";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "cn";

export default function NotFound() {
  return (
    <PublicShell>
      <section className="rentora-container flex min-h-[68vh] flex-col items-center justify-center py-20 text-center">
        <span className="inline-flex items-center rounded-full bg-[#301078] px-3.5 py-1 font-heading text-xs font-bold tracking-wider text-[#A7F000] uppercase">
          Error 404
        </span>
        <h1 className="mt-5 font-heading text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
          Equipment or Page Not Found
        </h1>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
          The page or equipment listing you requested may have moved or is no
          longer available in our active catalog.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link href="/" className={cn(buttonVariants({ variant: "lime", size: "lg" }))}>
            <ArrowLeft className="size-4" />
            Return Home
          </Link>
          <Link
            href="/equipment"
            className={cn(buttonVariants({ variant: "outline-purple", size: "lg" }))}
          >
            <Search className="size-4" />
            Browse All Equipment
          </Link>
        </div>
      </section>
    </PublicShell>
  );
}
