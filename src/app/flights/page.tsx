import type { Metadata } from "next";
import { Suspense } from "react";
import { FlightsPageContent } from "./FlightsPageContent";
import { FlightsPageFallback } from "./FlightsPageFallback";

export const metadata: Metadata = {
  title: "Search flights | TripZy",
  description: "Find and book flights with TripZy.",
};

export default function FlightsPage() {
  return (
    <Suspense fallback={<FlightsPageFallback />}>
      <FlightsPageContent />
    </Suspense>
  );
}
