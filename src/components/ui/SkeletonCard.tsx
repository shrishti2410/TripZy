import { cn } from "@/lib/utils";

type SkeletonCardProps = {
  variant?: "flight" | "hotel";
  className?: string;
};

export function SkeletonCard({ variant = "flight", className }: SkeletonCardProps) {
  if (variant === "hotel") {
    return (
      <div
        className={cn(
          "overflow-hidden rounded-xl border border-[#EDE9E3] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.06)]",
          className,
        )}
      >
        <div className="aspect-[16/10] animate-pulse bg-stone-100" />
        <div className="space-y-3 p-4">
          <div className="h-5 w-3/4 animate-pulse rounded-md bg-stone-100" />
          <div className="h-4 w-1/2 animate-pulse rounded-md bg-stone-100" />
          <div className="flex gap-2">
            <div className="h-6 w-16 animate-pulse rounded-md bg-stone-100" />
            <div className="h-6 w-20 animate-pulse rounded-md bg-stone-100" />
          </div>
          <div className="h-8 w-full animate-pulse rounded-lg bg-stone-100" />
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex gap-4 rounded-xl border border-[#EDE9E3] bg-white p-4 shadow-[0_1px_3px_rgba(0,0,0,0.06)]",
        className,
      )}
    >
      <div className="hidden h-24 w-28 shrink-0 animate-pulse rounded-lg bg-stone-100 sm:block" />
      <div className="min-w-0 flex-1 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="h-5 w-32 animate-pulse rounded-md bg-stone-100" />
          <div className="h-6 w-20 animate-pulse rounded-md bg-stone-100" />
        </div>
        <div className="h-4 w-full max-w-xs animate-pulse rounded-md bg-stone-100" />
        <div className="flex gap-4">
          <div className="h-4 w-24 animate-pulse rounded-md bg-stone-100" />
          <div className="h-4 w-24 animate-pulse rounded-md bg-stone-100" />
        </div>
        <div className="h-9 w-28 animate-pulse rounded-lg bg-stone-100" />
      </div>
    </div>
  );
}
