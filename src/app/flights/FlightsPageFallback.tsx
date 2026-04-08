import { SkeletonCard } from "@/components/ui/SkeletonCard";

export function FlightsPageFallback() {
  return (
    <div className="min-h-[60vh] bg-[#FAF8F5]">
      <div className="border-b border-[#EDE9E3] bg-white py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="h-48 animate-pulse rounded-2xl bg-stone-100" />
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-4">
          <SkeletonCard variant="flight" />
          <SkeletonCard variant="flight" />
        </div>
      </div>
    </div>
  );
}
