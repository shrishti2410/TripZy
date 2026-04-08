import type { Metadata } from "next";
import { FaresView } from "./FaresView";

export const metadata: Metadata = {
  title: "Select fare | TripZy",
  description: "Choose your fare class and complete your flight booking.",
};

export default function FaresPage() {
  return <FaresView />;
}
