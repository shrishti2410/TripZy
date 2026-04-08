"use client";

import { BookingProgress } from "@/components/booking/BookingProgress";
import { Card, CardContent } from "@/components/ui/Card";
import { formatFlightDate, formatFlightTime, flightDurationLabel, formatInr } from "@/lib/flights";
import { cn } from "@/lib/utils";
import { useBookingStore, type FareType } from "@/stores/bookingStore";
import { ArrowLeft, ArrowRight, Briefcase, Check, Plane, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import * as React from "react";

type TierDef = {
  key: FareType;
  label: string;
  priceMultiplier: number;
  baggage: string;
  cancellation: string;
  dateChange: string;
  meal: boolean;
  seatSelection: boolean;
  recommended?: boolean;
};

const TIERS: TierDef[] = [
  {
    key: "VALUE",
    label: "Value",
    priceMultiplier: 1,
    baggage: "15 kg check-in",
    cancellation: "Non-refundable",
    dateChange: "₹3,000 fee",
    meal: false,
    seatSelection: false,
  },
  {
    key: "FLEXI",
    label: "Flexi",
    priceMultiplier: 1.25,
    baggage: "25 kg check-in",
    cancellation: "₹3,500 fee",
    dateChange: "₹2,000 fee",
    meal: false,
    seatSelection: true,
    recommended: true,
  },
  {
    key: "SUPERFLEXI",
    label: "SuperFlexi",
    priceMultiplier: 1.6,
    baggage: "30 kg check-in",
    cancellation: "Free",
    dateChange: "Free",
    meal: true,
    seatSelection: true,
  },
];

function FeatureRow({
  label,
  value,
  positive,
}: {
  label: string;
  value: string;
  positive: boolean;
}) {
  return (
    <div className="flex items-start gap-2 py-1.5 border-b border-[#EDE9E3] last:border-0">
      {positive ? (
        <Check className="size-3.5 shrink-0 mt-0.5 text-emerald-600" />
      ) : (
        <X className="size-3.5 shrink-0 mt-0.5 text-[#78716C]" />
      )}
      <div className="min-w-0">
        <p className="text-xs text-[#78716C]">{label}</p>
        <p className="text-xs font-medium text-[#1C1917]">{value}</p>
      </div>
    </div>
  );
}

export function FaresView() {
  const router = useRouter();
  const { selectedFlight, setFare } = useBookingStore();

  if (!selectedFlight) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <Plane className="mx-auto mb-3 size-12 text-stone-200" />
        <p className="text-lg font-semibold text-[#1C1917]">No flight selected</p>
        <p className="mt-2 text-sm text-[#78716C]">
          Please search and click "View Fares" on a flight.
        </p>
        <Link
          href="/flights"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#C4622D] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#A8521F]"
        >
          Back to search
        </Link>
      </div>
    );
  }

  const duration = flightDurationLabel(
    selectedFlight.departureTime,
    selectedFlight.arrivalTime,
  );
  const stops = selectedFlight.stops ?? 0;

  function handleSelect(tier: TierDef) {
    const price = Math.round(selectedFlight!.price * tier.priceMultiplier);
    setFare(tier.key, price);
    router.push("/booking/passengers");
  }

  return (
    <div className="min-h-[60vh] bg-[#FAF8F5] py-8">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <BookingProgress current="fares" />

        <button
          onClick={() => router.back()}
          className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-[#78716C] hover:text-[#1C1917]"
        >
          <ArrowLeft className="size-4" />
          Back to results
        </button>

        {/* Flight summary strip */}
        <Card className="mb-6">
          <CardContent className="py-4">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-3">
                <Briefcase className="size-5 text-brand-600 shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-[#1C1917]">
                    {selectedFlight.airline.split(" (")[0]}
                    <span className="ml-2 text-xs font-normal text-[#78716C]">
                      {selectedFlight.flightNumber}
                    </span>
                  </p>
                  <p className="text-xs text-[#78716C]">
                    {formatFlightDate(selectedFlight.departureTime)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 flex-1 justify-center">
                <div className="text-center">
                  <p className="text-lg font-bold text-[#1C1917] tabular-nums">
                    {formatFlightTime(selectedFlight.departureTime)}
                  </p>
                  <p className="text-xs font-mono font-semibold text-[#78716C]">
                    {selectedFlight.origin}
                  </p>
                </div>
                <div className="flex flex-col items-center px-2">
                  <p className="text-[10px] text-[#78716C]">{duration}</p>
                  <ArrowRight className="size-4 text-[#78716C]" />
                  <p className="text-[10px] text-emerald-600 font-medium">
                    {stops === 0 ? "Non Stop" : `${stops} Stop`}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-lg font-bold text-[#1C1917] tabular-nums">
                    {formatFlightTime(selectedFlight.arrivalTime)}
                  </p>
                  <p className="text-xs font-mono font-semibold text-[#78716C]">
                    {selectedFlight.destination}
                  </p>
                </div>
              </div>
              <div className="text-right shrink-0">
                <p className="text-xs text-[#78716C]">from</p>
                <p className="text-xl font-bold text-[#1C1917] tabular-nums">
                  {formatInr(selectedFlight.price)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tier cards */}
        <h1 className="mb-4 text-lg font-bold text-[#1C1917]">Select your fare</h1>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {TIERS.map((tier) => {
            const price = Math.round(selectedFlight.price * tier.priceMultiplier);
            return (
              <div
                key={tier.key}
                className={cn(
                  "relative rounded-2xl border-2 bg-white overflow-hidden flex flex-col",
                  tier.recommended
                    ? "border-[#C4622D] shadow-[0_0_0_4px_rgba(196,98,45,0.10)]"
                    : "border-[#EDE9E3]",
                )}
              >
                {tier.recommended && (
                  <div className="bg-[#C4622D] px-4 py-1.5 text-center">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-white">
                      Recommended
                    </span>
                  </div>
                )}

                <div className="p-5 flex-1 flex flex-col">
                  <h2 className="text-base font-bold text-[#1C1917]">{tier.label}</h2>
                  <p className="mt-1 text-2xl font-bold text-[#1C1917] tabular-nums">
                    {formatInr(price)}
                  </p>
                  <p className="text-xs text-[#78716C] mb-4">per adult · incl. taxes</p>

                  <div className="flex-1 space-y-0">
                    <FeatureRow
                      label="Baggage"
                      value={tier.baggage}
                      positive={true}
                    />
                    <FeatureRow
                      label="Cancellation"
                      value={tier.cancellation}
                      positive={tier.cancellation === "Free"}
                    />
                    <FeatureRow
                      label="Date change"
                      value={tier.dateChange}
                      positive={tier.dateChange === "Free"}
                    />
                    <FeatureRow
                      label="Meal"
                      value={tier.meal ? "Included" : "Not included"}
                      positive={tier.meal}
                    />
                    <FeatureRow
                      label="Seat selection"
                      value={tier.seatSelection ? "Included" : "Paid"}
                      positive={tier.seatSelection}
                    />
                  </div>

                  <button
                    onClick={() => handleSelect(tier)}
                    className={cn(
                      "mt-5 w-full rounded-xl py-2.5 text-sm font-bold transition",
                      tier.recommended
                        ? "bg-[#C4622D] text-white hover:bg-[#A8521F]"
                        : "border-2 border-[#C4622D] text-[#C4622D] bg-white hover:bg-[#FEF3EE]",
                    )}
                  >
                    Select {tier.label}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
