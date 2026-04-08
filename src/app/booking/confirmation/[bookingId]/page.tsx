import type { Metadata } from "next";
import { ConfirmationView } from "./ConfirmationView";

export const metadata: Metadata = {
  title: "Booking confirmed | TripZy",
};

export default function ConfirmationPage() {
  return <ConfirmationView />;
}
