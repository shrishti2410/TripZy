"use client";

import { cn } from "@/lib/utils";
import { ArrowLeftRight, Calendar, MapPin, Plane, Search, Users, Hotel } from "lucide-react";
import { useRouter } from "next/navigation";
import * as React from "react";

type Tab = "flights" | "hotels";
type TripType = "one-way" | "round-trip";

export function HeroSearch() {
  const [tab, setTab] = React.useState<Tab>("flights");

  return (
    <div className="rounded-t-2xl bg-white border border-[#EDE9E3] shadow-[0_1px_3px_rgba(0,0,0,0.06)] overflow-hidden">
      {/* Tabs */}
      <div className="flex border-b border-[#EDE9E3]">
        <TabBtn active={tab === "flights"} onClick={() => setTab("flights")}>
          <Plane className="size-4" aria-hidden />
          Flights
        </TabBtn>
        <TabBtn active={tab === "hotels"} onClick={() => setTab("hotels")}>
          <Hotel className="size-4" aria-hidden />
          Hotels
        </TabBtn>
      </div>

      {/* Forms */}
      <div className="p-5">
        {tab === "flights" ? <FlightSearchForm /> : <HotelSearchForm />}
      </div>
    </div>
  );
}

function TabBtn({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex items-center gap-2 px-6 py-3.5 text-sm font-semibold transition-colors border-b-2",
        active
          ? "border-brand-600 text-brand-600 bg-white"
          : "border-transparent text-[#78716C] hover:text-[#1C1917] hover:bg-stone-50",
      )}
    >
      {children}
    </button>
  );
}

const inputCls = "w-full h-11 rounded-lg border border-[#D6D0C8] bg-white pl-9 pr-3 text-sm text-[#1C1917] placeholder:text-[#78716C] focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20";

function FlightSearchForm() {
  const router = useRouter();
  const [tripType, setTripType] = React.useState<TripType>("one-way");
  const [origin, setOrigin] = React.useState("");
  const [destination, setDestination] = React.useState("");
  const [date, setDate] = React.useState("");
  const [returnDate, setReturnDate] = React.useState("");
  const [passengers, setPassengers] = React.useState("1");
  const today = new Date().toISOString().slice(0, 10);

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
    <form onSubmit={onSubmit} className="space-y-4">
      {/* Trip type toggle */}
      <div className="flex gap-4">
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

      {/* Route + Date row */}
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
              required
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
              required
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
              required
              className={inputCls}
            />
          </div>
        </div>

        {/* Return date (round trip) */}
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
        <div className="w-full lg:w-32">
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
          <Search className="size-4" />
          Search
        </button>
      </div>
    </form>
  );
}

function HotelSearchForm() {
  const router = useRouter();
  const today = new Date().toISOString().slice(0, 10);
  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  const [city, setCity] = React.useState("");
  const [checkIn, setCheckIn] = React.useState(today);
  const [checkOut, setCheckOut] = React.useState(tomorrow);
  const [rooms, setRooms] = React.useState("1");

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!city || !checkIn || !checkOut) return;
    router.push(
      `/hotels?city=${encodeURIComponent(city)}&checkIn=${checkIn}&checkOut=${checkOut}&rooms=${rooms}`,
    );
  }

  return (
    <form onSubmit={onSubmit}>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
        {/* City */}
        <div className="flex-1">
          <label className="block text-xs font-medium text-[#78716C] mb-1">City / Destination</label>
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-[#78716C]" />
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Mumbai, Delhi, Goa…"
              required
              className={inputCls}
            />
          </div>
        </div>

        {/* Check-in */}
        <div className="flex-1">
          <label className="block text-xs font-medium text-[#78716C] mb-1">Check-in</label>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-[#78716C]" />
            <input
              type="date"
              value={checkIn}
              min={today}
              onChange={(e) => setCheckIn(e.target.value)}
              required
              className={inputCls}
            />
          </div>
        </div>

        {/* Check-out */}
        <div className="flex-1">
          <label className="block text-xs font-medium text-[#78716C] mb-1">Check-out</label>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-[#78716C]" />
            <input
              type="date"
              value={checkOut}
              min={checkIn || today}
              onChange={(e) => setCheckOut(e.target.value)}
              required
              className={inputCls}
            />
          </div>
        </div>

        {/* Rooms */}
        <div className="w-full lg:w-28">
          <label className="block text-xs font-medium text-[#78716C] mb-1">Rooms</label>
          <div className="relative">
            <Users className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-[#78716C]" />
            <input
              type="number"
              min={1}
              max={10}
              value={rooms}
              onChange={(e) => setRooms(e.target.value)}
              className={inputCls}
            />
          </div>
        </div>

        {/* Search */}
        <button
          type="submit"
          className="flex h-11 items-center justify-center gap-2 rounded-lg bg-brand-600 px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-500 active:bg-brand-700 lg:min-w-[140px]"
        >
          <Search className="size-4" />
          Search
        </button>
      </div>
    </form>
  );
}
