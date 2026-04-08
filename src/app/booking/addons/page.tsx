import type { Metadata } from "next";
import { AddonsView } from "./AddonsView";

export const metadata: Metadata = {
  title: "Add-ons | TripZy",
};

export default function AddonsPage() {
  return <AddonsView />;
}
