import type { Metadata } from "next";
import { FlightDetailView } from "./FlightDetailView";

export const metadata: Metadata = {
  title: "Flight details | TripZy",
  description: "Review flight details and book on TripZy.",
};

export default function FlightDetailPage() {
  return <FlightDetailView />;
}
