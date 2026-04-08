import type { Metadata } from "next";
import { PassengersView } from "./PassengersView";

export const metadata: Metadata = {
  title: "Passenger details | TripZy",
};

export default function PassengersPage() {
  return <PassengersView />;
}
