import Image from "next/image";

export default function Loading() {
  return (
    <div className="flex min-h-[70vh] w-full flex-col items-center justify-center gap-4 bg-background px-4">
      <div className="relative flex size-16 items-center justify-center rounded-2xl border border-[#301078]/15 bg-card shadow-md">
        <div className="absolute inset-0 animate-ping rounded-2xl border-2 border-[#A7F000]/40" />
        <Image
          src="/images/brand/rentora-mark.png"
          alt="Loading Rentora"
          width={40}
          height={40}
          className="size-10 object-contain"
        />
      </div>
      <div className="text-center">
        <p className="font-heading text-base font-bold text-[#301078] dark:text-white">
          Preparing Rentora...
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Loading equipment availability and marketplace data
        </p>
      </div>
    </div>
  );
}
