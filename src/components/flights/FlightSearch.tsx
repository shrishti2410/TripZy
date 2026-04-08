"use client";

import { cn } from "@/lib/utils";
import { ArrowLeftRight, Calendar, MapPin, Users } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import * as React from "react";

type TripType = "one-way" | "round-trip";

const inputCls = "w-full h-11 rounded-lg border border-[#D6D0C8] bg-white pl-9 pr-3 text-sm text-[#1C1917] placeholder:text-[#78716C] focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20";

export function FlightSearch({ className }: { className?: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [tripType, setTripType] = React.useState<TripType>("one-way");
  const [origin, setOrigin] = React.useState(() => searchParams.get("origin") ?? "");
  const [destination, setDestination] = React.useState(() => searchParams.get("destination") ?? "");
  const [date, setDate] = React.useState(() => searchParams.get("date") ?? "");
  const [returnDate, setReturnDate] = React.useState(() => searchParams.get("returnDate") ?? "");
  const [passengers, setPassengers] = React.useState(() => searchParams.get("passengers") ?? "1");
  const today = new Date().toISOString().slice(0, 10);

  React.useEffect(() => {
    setOrigin(searchParams.get("origin") ?? "");
    setDestination(searchParams.get("destination") ?? "");
    setDate(searchParams.get("date") ?? "");
    setReturnDate(searchParams.get("returnDate") ?? "");
    setPassengers(searchParams.get("passengers") ?? "1");
  }, [searchParams]);

  function swap() {
    setOrigin(destination);
    setDestination(origin);
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const o = origin.trim().toUpperCase();
    const d = destination.trim().toUpperCase();
    const p = Math.min(9, Math.max(1, parseInt(passengers, 10) || 1));
    const params = new URLSearchParams();
    params.set("origin", o);
    params.set("destination", d);
    if (date) params.set("date", date);
    params.set("passengers", String(p));
    if (tripType === "round-trip" && returnDate) params.set("returnDate", returnDate);
    router.push(`/flights?${params.toString()}`);
  }

  return (
    <form onSubmit={onSubmit} className={cn("rounded-2xl border border-[#EDE9E3] bg-white p-4 shadow-[0_1px_3px_rgba(0,0,0,0.06)]", className)}>
      {/* Trip type */}
      <div className="flex gap-4 mb-4">
        {(["one-way", "round-trip"] as TripType[]).map((t) => (
          <label key={t} className="flex items-center gap-2 cursor-pointer text-sm font-medium text-[#78716C]">
            <input
              type="radio"
              name="tripType"
              checked={tripType === t}
              onChange={() => setTripType(t)}
              className="accent-brand-600"
            />
            {t === "one-way" ? "One Way" : "Round Trip"}
          </label>
        ))}
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
        {/* From */}
        <div className="flex-1">
          <label className="block text-xs font-medium text-[#78716C] mb-1">From</label>
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-[#78716C]" />
            <input
              type="text"
              value={origin}
              onChange={(e) => setOrigin(e.target.value.toUpperCase())}
              placeholder="DEL"
              maxLength={3}
              autoComplete="off"
              className={inputCls + " font-mono uppercase"}
            />
          </div>
        </div>

        {/* Swap */}
        <div className="flex justify-center lg:pb-0.5">
          <button
            type="button"
            onClick={swap}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#EDE9E3] bg-white shadow-sm text-[#78716C] transition hover:bg-brand-50 hover:text-brand-600 hover:border-brand-300"
            aria-label="Swap origin and destination"
          >
            <ArrowLeftRight className="size-4" />
          </button>
        </div>

        {/* To */}
        <div className="flex-1">
          <label className="block text-xs font-medium text-[#78716C] mb-1">To</label>
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-[#78716C]" />
            <input
              type="text"
              value={destination}
              onChange={(e) => setDestination(e.target.value.toUpperCase())}
              placeholder="BOM"
              maxLength={3}
              autoComplete="off"
              className={inputCls + " font-mono uppercase"}
            />
          </div>
        </div>

        {/* Departure date */}
        <div className="flex-1">
          <label className="block text-xs font-medium text-[#78716C] mb-1">Departure</label>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-[#78716C]" />
            <input
              type="date"
              value={date}
              min={today}
              onChange={(e) => setDate(e.target.value)}
              className={inputCls}
            />
          </div>
        </div>

        {/* Return date */}
        {tripType === "round-trip" && (
          <div className="flex-1">
            <label className="block text-xs font-medium text-[#78716C] mb-1">Return</label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-[#78716C]" />
              <input
                type="date"
                value={returnDate}
                min={date || today}
                onChange={(e) => setReturnDate(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>
        )}

        {/* Passengers */}
        <div className="w-full lg:w-28">
          <label className="block text-xs font-medium text-[#78716C] mb-1">Passengers</label>
          <div className="relative">
            <Users className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-[#78716C]" />
            <input
              type="number"
              min={1}
              max={9}
              value={passengers}
              onChange={(e) => setPassengers(e.target.value)}
              className={inputCls}
            />
          </div>
        </div>

        {/* Search button */}
        <button
          type="submit"
          className="flex h-11 items-center justify-center gap-2 rounded-lg bg-brand-600 px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-500 active:bg-brand-700 lg:min-w-[140px]"
        >
          Search Flights
        </button>
      </div>
    </form>
  );
}
