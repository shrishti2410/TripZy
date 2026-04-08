import { Suspense } from "react";
import type { Metadata } from "next";
import { HotelsPageContent } from "./HotelsPageContent";

export const metadata: Metadata = { title: "Hotels – TripZy" };

export default function HotelsPage() {
  return (
    <Suspense fallback={<HotelsPageFallback />}>
      <HotelsPageContent />
    </Suspense>
  );
}

function HotelsPageFallback() {
  return (
    <main className="min-h-screen bg-[#FAF8F5] pt-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="h-24 bg-stone-100 rounded-2xl animate-pulse mb-6" />
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-48 bg-stone-100 rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    </main>
  );
}
