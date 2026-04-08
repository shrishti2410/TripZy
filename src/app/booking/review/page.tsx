import type { Metadata } from "next";
import { ReviewView } from "./ReviewView";

export const metadata: Metadata = {
  title: "Review & pay | TripZy",
};

export default function ReviewPage() {
  return <ReviewView />;
}
