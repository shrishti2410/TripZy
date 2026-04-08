"use client";

import { BookingCard } from "@/components/bookings";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { useBookings, useCancelBooking, type Booking } from "@/hooks/useBookings";
import { useState } from "react";

type Tab = "upcoming" | "past";

function isUpcoming(b: Booking): boolean {
  if (b.status !== "CONFIRMED") return false;
  const ref =
    b.type === "FLIGHT" && b.flight
      ? new Date(b.flight.departureTime)
      : b.checkIn
        ? new Date(b.checkIn)
        : null;
  return ref !== null && ref > new Date();
}

export default function BookingsPage() {
  const { data, isLoading, error } = useBookings();
  const cancel = useCancelBooking();
  const [tab, setTab] = useState<Tab>("upcoming");
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const bookings = data?.bookings ?? [];
  const upcoming = bookings.filter(isUpcoming);
  const past = bookings.filter((b) => !isUpcoming(b));
  const shown = tab === "upcoming" ? upcoming : past;

  function handleCancel(id: string) {
    setCancellingId(id);
    cancel.mutate(id, { onSettled: () => setCancellingId(null) });
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      <div className="mx-auto max-w-3xl px-4 py-8">
        <h1 className="text-2xl font-bold text-[#1C1917]">My Bookings</h1>
        <p className="mt-1 text-sm text-[#78716C]">
          Manage your flight and hotel reservations.
        </p>

        {/* Tabs — underline style */}
        <div className="mt-6 flex border-b border-[#EDE9E3]">
          {(["upcoming", "past"] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={[
                "flex items-center gap-2 px-5 py-3 text-sm font-semibold capitalize transition-colors border-b-2",
                tab === t
                  ? "border-brand-600 text-brand-600"
                  : "border-transparent text-[#78716C] hover:text-[#1C1917]",
              ].join(" ")}
            >
              {t}
              {t === "upcoming" && upcoming.length > 0 && (
                <span className="inline-flex items-center justify-center rounded-full bg-brand-600 px-1.5 py-0.5 text-[10px] leading-none text-white">
                  {upcoming.length}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="mt-6">
          {isLoading && <LoadingSpinner label="Loading bookings" />}

          {error && (
            <p className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              Failed to load bookings. Please try again.
            </p>
          )}

          {!isLoading && !error && shown.length === 0 && (
            <div className="flex flex-col items-center gap-2 py-16 text-center">
              <p className="text-lg font-semibold text-[#1C1917]">
                No {tab} bookings
              </p>
              <p className="text-sm text-[#78716C]">
                {tab === "upcoming"
                  ? "You have no upcoming trips. Start by searching for flights or hotels."
                  : "Your past and cancelled bookings will appear here."}
              </p>
            </div>
          )}

          <ul className="space-y-4">
            {shown.map((b) => (
              <li key={b.id}>
                <BookingCard
                  booking={b}
                  onCancel={handleCancel}
                  cancelling={cancellingId === b.id && cancel.isPending}
                />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
