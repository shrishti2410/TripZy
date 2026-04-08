"use client";

import { FlightCard } from "@/components/flights/FlightCard";
import { HotelCard } from "@/components/hotels/HotelCard";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { useRemoveSavedItem, useWishlist, type WishlistItem } from "@/hooks/useWishlist";
import type { FlightRow } from "@/lib/flights";
import { Heart } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

type Tab = "ALL" | "FLIGHT" | "HOTEL";

function toFlightRow(item: WishlistItem): FlightRow | null {
  const f = item.flight;
  if (!f) return null;
  return {
    id: f.id,
    airline: f.airline,
    flightNumber: f.flightNumber,
    origin: f.origin,
    destination: f.destination,
    departureTime: f.departureTime,
    arrivalTime: f.arrivalTime,
    price: f.price,
    totalSeats: f.totalSeats,
    availableSeats: f.availableSeats,
    class: f.class,
    status: f.status,
    stops: f.stops,
    viaCity: f.viaCity ?? undefined,
  };
}

export default function WishlistPage() {
  const { data, isLoading, error } = useWishlist();
  const remove = useRemoveSavedItem();
  const [tab, setTab] = useState<Tab>("ALL");

  const items = data?.items ?? [];
  const flights = items.filter((i) => i.type === "FLIGHT");
  const hotels = items.filter((i) => i.type === "HOTEL");

  const shown =
    tab === "FLIGHT" ? flights : tab === "HOTEL" ? hotels : items;

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      <div className="mx-auto max-w-3xl px-4 py-8">
        <div className="flex items-center gap-3">
          <Heart className="size-6 fill-brand-600 text-brand-600" aria-hidden />
          <h1 className="text-2xl font-bold text-[#1C1917]">Saved Trips</h1>
        </div>
        <p className="mt-1 text-sm text-[#78716C]">Flights and hotels you&apos;ve hearted.</p>

        {/* Tabs */}
        <div className="mt-6 flex border-b border-[#EDE9E3]">
          {([
            { key: "ALL", label: "All", count: items.length },
            { key: "FLIGHT", label: "Flights", count: flights.length },
            { key: "HOTEL", label: "Hotels", count: hotels.length },
          ] as { key: Tab; label: string; count: number }[]).map(({ key, label, count }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={[
                "flex items-center gap-2 px-5 py-3 text-sm font-semibold capitalize transition-colors border-b-2",
                tab === key
                  ? "border-brand-600 text-brand-600"
                  : "border-transparent text-[#78716C] hover:text-[#1C1917]",
              ].join(" ")}
            >
              {label}
              {count > 0 && (
                <span className="inline-flex items-center justify-center rounded-full bg-brand-600 px-1.5 py-0.5 text-[10px] leading-none text-white">
                  {count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="mt-6">
          {isLoading && <LoadingSpinner label="Loading saved trips" />}

          {error && (
            <p className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              Failed to load wishlist. Please try again.
            </p>
          )}

          {!isLoading && !error && shown.length === 0 && (
            <div className="flex flex-col items-center gap-3 py-16 text-center">
              <Heart className="size-10 text-[#D6D0C8]" aria-hidden />
              <p className="text-lg font-semibold text-[#1C1917]">Nothing saved yet</p>
              <p className="text-sm text-[#78716C]">
                Tap the heart icon on any flight or hotel to save it here.
              </p>
              <div className="mt-2 flex gap-3">
                <Link
                  href="/flights"
                  className="rounded-lg border border-brand-600 px-4 py-2 text-sm font-semibold text-brand-600 transition hover:bg-brand-600 hover:text-white"
                >
                  Browse Flights
                </Link>
                <Link
                  href="/hotels"
                  className="rounded-lg border border-brand-600 px-4 py-2 text-sm font-semibold text-brand-600 transition hover:bg-brand-600 hover:text-white"
                >
                  Browse Hotels
                </Link>
              </div>
            </div>
          )}

          <ul className="space-y-4">
            {shown.map((item) => {
              if (item.type === "FLIGHT") {
                const flight = toFlightRow(item);
                if (!flight) return null;
                return (
                  <li key={item.id}>
                    <FlightCard flight={flight} />
                  </li>
                );
              }
              if (item.type === "HOTEL" && item.hotel) {
                return (
                  <li key={item.id}>
                    <HotelCard hotel={item.hotel} />
                  </li>
                );
              }
              return null;
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
