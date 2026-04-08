import type { Metadata } from "next";
import { SeatsView } from "./SeatsView";

export const metadata: Metadata = {
  title: "Seat selection | TripZy",
};

export default function SeatsPage() {
  return <SeatsView />;
}
