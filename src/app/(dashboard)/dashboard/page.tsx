"use client";

import { Card, CardContent } from "@/components/ui/Card";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { useBookings, type Booking } from "@/hooks/useBookings";
import { flightDurationLabel, formatFlightDate, formatFlightTime, formatInr } from "@/lib/flights";
import { ArrowRight, Building2, CalendarDays, CreditCard, Plane, Ticket } from "lucide-react";
import { useSession } from "next-auth/react";
import Link from "next/link";

// ── helpers ──────────────────────────────────────────────────────────────────

function refDate(b: Booking): Date | null {
  if (b.type === "FLIGHT" && b.flight) return new Date(b.flight.departureTime);
  if (b.type === "HOTEL" && b.checkIn) return new Date(b.checkIn);
  return null;
}

function isUpcoming(b: Booking): boolean {
  if (b.status !== "CONFIRMED") return false;
  const d = refDate(b);
  return d !== null && d > new Date();
}

// ── page ─────────────────────────────────────────────────────────────────────

export default function DashboardPage() {
  const { data: session } = useSession();
  const { data, isLoading, error } = useBookings();

  const bookings = data?.bookings ?? [];

  const totalCount = bookings.length;

  const totalSpent = bookings
    .filter((b) => b.paymentStatus === "PAID")
    .reduce((sum, b) => sum + b.totalPrice, 0);

  const upcomingTrips = bookings
    .filter(isUpcoming)
    .sort((a, b) => refDate(a)!.getTime() - refDate(b)!.getTime())
    .slice(0, 3);

  const nextTrip = upcomingTrips[0] ?? null;
  const firstName = session?.user?.name?.split(" ")[0];

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      <div className="mx-auto max-w-4xl space-y-8 px-4 py-8">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-[#1C1917]">
            Welcome back{firstName ? `, ${firstName}` : ""}
          </h1>
          <p className="mt-1 text-sm text-[#78716C]">
            Here&apos;s an overview of your travel activity.
          </p>
        </div>

        {isLoading && <LoadingSpinner label="Loading dashboard" />}

        {error && (
          <p className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            Failed to load your bookings. Please try again.
          </p>
        )}

        {!isLoading && !error && (
          <>
            {/* Stats row */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <StatCard
                icon={<Ticket className="size-5 text-brand-600" />}
                label="Total Bookings"
                value={String(totalCount)}
              />
              <StatCard
                icon={<CalendarDays className="size-5 text-brand-600" />}
                label="Upcoming Trips"
                value={String(upcomingTrips.length)}
              />
              <StatCard
                icon={<CreditCard className="size-5 text-brand-600" />}
                label="Total Spent"
                value={formatInr(totalSpent)}
              />
            </div>

            {/* Next trip highlight */}
            {nextTrip && (
              <section>
                <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#78716C]">
                  Next Trip
                </h2>
                <NextTripCard booking={nextTrip} />
              </section>
            )}

            {/* Upcoming list */}
            {upcomingTrips.length > 0 && (
              <section>
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-[#78716C]">
                    Upcoming ({upcomingTrips.length})
                  </h2>
                  <Link
                    href="/bookings"
                    className="text-xs font-medium text-brand-600 hover:underline"
                  >
                    View all bookings →
                  </Link>
                </div>
                <ul className="space-y-3">
                  {upcomingTrips.map((b) => (
                    <li key={b.id}>
                      <TripRow booking={b} />
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Empty state */}
            {upcomingTrips.length === 0 && (
              <div className="flex flex-col items-center gap-3 py-14 text-center">
                <Plane
                  className="size-12 text-stone-200"
                  aria-hidden
                />
                <p className="text-lg font-semibold text-[#1C1917]">
                  No upcoming trips
                </p>
                <p className="max-w-xs text-sm text-[#78716C]">
                  Ready to explore? Book your next flight or hotel.
                </p>
                <div className="mt-1 flex gap-3">
                  <Link
                    href="/flights"
                    className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-500"
                  >
                    Search Flights
                  </Link>
                  <Link
                    href="/hotels"
                    className="rounded-lg border border-brand-600 px-4 py-2 text-sm font-semibold text-brand-600 hover:bg-brand-50"
                  >
                    Search Hotels
                  </Link>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

// ── stat card ─────────────────────────────────────────────────────────────────

function StatCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4 py-5">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50">
          {icon}
        </div>
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-[#78716C]">
            {label}
          </p>
          <p className="truncate text-2xl font-bold text-[#1C1917]">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}

// ── next trip highlight card ──────────────────────────────────────────────────

function NextTripCard({ booking }: { booking: Booking }) {
  if (booking.type === "FLIGHT" && booking.flight) {
    const f = booking.flight;
    const duration = flightDurationLabel(f.departureTime, f.arrivalTime);
    return (
      <Card className="border-brand-100 bg-gradient-to-br from-brand-50 to-white">
        <CardContent className="p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm">
                  <Plane className="size-5" aria-hidden />
                </div>
                <div>
                  <p className="font-semibold text-[#1C1917]">{f.airline}</p>
                  <p className="text-xs text-[#78716C]">
                    {f.flightNumber} · {f.class}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-mono text-2xl font-bold text-[#1C1917]">
                  {f.origin}
                </span>
                <ArrowRight className="size-5 shrink-0 text-brand-600" aria-hidden />
                <span className="font-mono text-2xl font-bold text-[#1C1917]">
                  {f.destination}
                </span>
                <span className="text-sm text-[#78716C]">· {duration}</span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs text-[#78716C]">Departure</p>
              <p className="text-xl font-bold text-[#1C1917]">
                {formatFlightTime(f.departureTime)}
              </p>
              <p className="text-sm text-[#78716C]">{formatFlightDate(f.departureTime)}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (booking.type === "HOTEL" && booking.hotel) {
    const h = booking.hotel;
    return (
      <Card className="border-brand-100 bg-gradient-to-br from-brand-50 to-white">
        <CardContent className="p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm">
                  <Building2 className="size-5" aria-hidden />
                </div>
                <div>
                  <p className="font-semibold text-[#1C1917]">{h.name}</p>
                  <p className="text-xs text-[#78716C]">
                    {h.city}, {h.country}
                  </p>
                </div>
              </div>
              {booking.room && (
                <p className="text-sm text-[#78716C]">
                  Room {booking.room.roomNumber} · {booking.room.type}
                </p>
              )}
            </div>
            {booking.checkIn && (
              <div className="text-right">
                <p className="text-xs text-[#78716C]">Check-in</p>
                <p className="text-xl font-bold text-[#1C1917]">
                  {formatFlightDate(booking.checkIn)}
                </p>
                {booking.checkOut && (
                  <p className="text-sm text-[#78716C]">
                    until {formatFlightDate(booking.checkOut)}
                  </p>
                )}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  return null;
}

// ── compact trip row ──────────────────────────────────────────────────────────

function TripRow({ booking }: { booking: Booking }) {
  const d = refDate(booking);

  return (
    <Card>
      <CardContent className="flex items-center gap-4 py-4">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-600 text-white">
          {booking.type === "FLIGHT" ? (
            <Plane className="size-4" aria-hidden />
          ) : (
            <Building2 className="size-4" aria-hidden />
          )}
        </div>

        <div className="min-w-0 flex-1">
          {booking.type === "FLIGHT" && booking.flight ? (
            <>
              <p className="font-semibold text-[#1C1917]">
                {booking.flight.flightNumber}
                <span className="mx-1.5 inline-flex items-center gap-1 text-sm font-normal text-[#78716C]">
                  <span className="font-mono font-bold text-[#1C1917]">
                    {booking.flight.origin}
                  </span>
                  <ArrowRight className="size-3 text-brand-600" aria-hidden />
                  <span className="font-mono font-bold text-[#1C1917]">
                    {booking.flight.destination}
                  </span>
                </span>
              </p>
              <p className="text-xs text-[#78716C]">{booking.flight.airline}</p>
            </>
          ) : booking.hotel ? (
            <>
              <p className="font-semibold text-[#1C1917]">{booking.hotel.name}</p>
              <p className="text-xs text-[#78716C]">
                {booking.hotel.city}, {booking.hotel.country}
              </p>
            </>
          ) : null}
        </div>

        {d && (
          <div className="shrink-0 text-right">
            <p className="text-sm font-medium text-[#1C1917]">
              {formatFlightDate(d.toISOString())}
            </p>
            {booking.type === "FLIGHT" && booking.flight && (
              <p className="text-xs text-[#78716C]">
                {formatFlightTime(booking.flight.departureTime)}
              </p>
            )}
            {booking.type === "HOTEL" && booking.checkOut && (
              <p className="text-xs text-[#78716C]">
                → {formatFlightDate(booking.checkOut)}
              </p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
