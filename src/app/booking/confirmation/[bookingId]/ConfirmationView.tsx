"use client";

import { formatFlightDate, formatFlightTime, flightDurationLabel, formatInr } from "@/lib/flights";
import { cn } from "@/lib/utils";
import { ArrowRight, Calendar, CheckCircle2, ClipboardCopy, Download, ExternalLink } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import * as React from "react";

type BookingData = {
  id: string;
  pnr: string | null;
  totalPrice: number;
  fareType: string | null;
  seatNumber: string | null;
  mealPreference: string | null;
  passengerName: string | null;
  paymentMethod: string | null;
  passengerDetails: unknown;
  externalFlightData: unknown;
  createdAt: string;
};

type FlightData = {
  airline: string;
  flightNumber: string;
  origin: string;
  destination: string;
  departureTime: string;
  arrivalTime: string;
  stops: number;
};

function isFlight(d: unknown): d is FlightData {
  return (
    typeof d === "object" && d !== null &&
    "airline" in d && "flightNumber" in d && "origin" in d
  );
}

type Passenger = { title: string; firstName: string; lastName: string; email?: string };

function isPassengerList(d: unknown): d is Passenger[] {
  return Array.isArray(d) && d.length > 0;
}

function generateICS(flight: FlightData, pnr: string): string {
  const dep = new Date(flight.departureTime);
  const arr = new Date(flight.arrivalTime);
  const fmt = (d: Date) =>
    d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//TripZy//EN",
    "BEGIN:VEVENT",
    `UID:${pnr}@tripzy.in`,
    `DTSTART:${fmt(dep)}`,
    `DTEND:${fmt(arr)}`,
    `SUMMARY:${flight.airline} ${flight.flightNumber} — ${flight.origin} to ${flight.destination}`,
    `DESCRIPTION:Booking ref: ${pnr}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

function downloadBlob(content: string, fileName: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(url);
}

export function ConfirmationView() {
  const params = useParams();
  const bookingId = typeof params.bookingId === "string" ? params.bookingId : "";

  const [booking, setBooking] = React.useState<BookingData | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [copied, setCopied] = React.useState(false);
  const [animDone, setAnimDone] = React.useState(false);

  React.useEffect(() => {
    async function load() {
      if (!bookingId) return;
      try {
        const res = await fetch(`/api/bookings/${bookingId}`);
        const data = (await res.json().catch(() => ({}))) as {
          booking?: BookingData;
          error?: string;
        };
        if (!res.ok) throw new Error(data.error ?? "Failed to load booking");
        setBooking(data.booking ?? null);
        console.log(`[Confirmation] PNR: ${data.booking?.pnr} — email would be sent to passenger`);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load");
      } finally {
        setLoading(false);
      }
    }
    void load();
    const t = setTimeout(() => setAnimDone(true), 800);
    return () => clearTimeout(t);
  }, [bookingId]);

  if (loading) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <div className="mx-auto mb-4 h-16 w-16 animate-spin rounded-full border-4 border-[#EDE9E3] border-t-[#C4622D]" />
        <p className="text-[#78716C]">Loading your confirmation…</p>
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <p className="text-lg font-semibold text-[#1C1917]">{error ?? "Booking not found"}</p>
        <Link href="/bookings" className="mt-4 inline-block text-[#C4622D] hover:underline">
          View my bookings
        </Link>
      </div>
    );
  }

  const flight = isFlight(booking.externalFlightData) ? booking.externalFlightData : null;
  const paxList = isPassengerList(booking.passengerDetails) ? booking.passengerDetails : null;
  const pnr = booking.pnr ?? "—";

  return (
    <div className="min-h-[60vh] bg-[#FAF8F5] py-8">
      <div className="mx-auto max-w-2xl px-4 sm:px-6">
        {/* Success header */}
        <div className="mb-8 text-center">
          <div
            className={cn(
              "mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 transition-transform duration-700",
              animDone ? "scale-100" : "scale-50 opacity-0",
            )}
          >
            <CheckCircle2 className="size-10 text-emerald-600" />
          </div>
          <h1 className="text-2xl font-bold text-[#1C1917]">Booking Confirmed!</h1>
          <p className="mt-1 text-[#78716C]">Your e-ticket will be sent to your email.</p>

          {/* PNR */}
          <div className="mt-4 inline-block rounded-2xl border-2 border-[#C4622D] bg-white px-8 py-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#78716C]">
              Booking Reference (PNR)
            </p>
            <p className="mt-1 font-mono text-4xl font-bold tracking-widest text-[#C4622D]">
              {pnr}
            </p>
          </div>
        </div>

        {/* Flight details */}
        {flight && (
          <div className="mb-4 rounded-2xl border border-[#EDE9E3] bg-white p-5">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-[#78716C]">Flight details</p>
            <p className="font-semibold text-[#1C1917]">
              {flight.airline.split(" (")[0]} · {flight.flightNumber}
            </p>
            <p className="text-sm text-[#78716C]">{formatFlightDate(flight.departureTime)}</p>
            <div className="mt-3 flex items-center gap-4">
              <div>
                <p className="text-2xl font-bold text-[#1C1917] tabular-nums">
                  {formatFlightTime(flight.departureTime)}
                </p>
                <p className="text-xs font-mono font-semibold text-[#78716C]">{flight.origin}</p>
              </div>
              <div className="flex flex-col items-center px-2">
                <p className="text-xs text-[#78716C]">
                  {flightDurationLabel(flight.departureTime, flight.arrivalTime)}
                </p>
                <ArrowRight className="size-5 text-[#78716C]" />
                <p className="text-[10px] text-emerald-600 font-medium">
                  {(flight.stops ?? 0) === 0 ? "Non Stop" : `${flight.stops} Stop`}
                </p>
              </div>
              <div>
                <p className="text-2xl font-bold text-[#1C1917] tabular-nums">
                  {formatFlightTime(flight.arrivalTime)}
                </p>
                <p className="text-xs font-mono font-semibold text-[#78716C]">{flight.destination}</p>
              </div>
              <div className="ml-auto text-right">
                <p className="text-xs text-[#78716C]">Fare</p>
                <p className="text-sm font-semibold text-[#1C1917]">{booking.fareType ?? "—"}</p>
              </div>
            </div>
          </div>
        )}

        {/* Passenger details */}
        {paxList && (
          <div className="mb-4 rounded-2xl border border-[#EDE9E3] bg-white p-5">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#78716C]">Passengers</p>
            <div className="space-y-1">
              {paxList.map((p, i) => (
                <div key={i} className="flex items-center justify-between text-sm">
                  <span className="text-[#1C1917] font-medium">
                    {p.title} {p.firstName} {p.lastName}
                  </span>
                  {p.email && <span className="text-xs text-[#78716C]">{p.email}</span>}
                </div>
              ))}
            </div>
            {booking.seatNumber && (
              <p className="mt-2 text-sm text-[#78716C]">Seat: <span className="font-semibold text-[#1C1917]">{booking.seatNumber}</span></p>
            )}
            {booking.mealPreference && (
              <p className="text-sm text-[#78716C]">Meal: <span className="font-semibold text-[#1C1917]">{booking.mealPreference}</span></p>
            )}
          </div>
        )}

        {/* Total paid */}
        <div className="mb-4 rounded-2xl border border-[#EDE9E3] bg-white p-5">
          <div className="flex justify-between text-base font-bold">
            <span className="text-[#1C1917]">Total paid</span>
            <span className="text-[#C4622D]">{formatInr(booking.totalPrice)}</span>
          </div>
          {booking.paymentMethod && (
            <p className="mt-0.5 text-xs text-[#78716C]">via {booking.paymentMethod}</p>
          )}
        </div>

        {/* Important info */}
        <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-5">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-amber-800">Important information</p>
          <ul className="space-y-1 text-sm text-amber-700">
            <li>· Web check-in opens 48 hours before departure</li>
            <li>· Carry a government-issued photo ID</li>
            <li>· Arrive at the airport at least 2 hours before departure</li>
            <li>· Baggage policy: as per your selected fare tier</li>
          </ul>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <button
            onClick={() => {
              if (!flight || !pnr) return;
              const ics = generateICS(flight, pnr);
              downloadBlob(ics, `tripzy-${pnr}.ics`, "text/calendar");
            }}
            className="flex flex-col items-center gap-1.5 rounded-xl border border-[#EDE9E3] bg-white p-3 text-xs font-medium text-[#1C1917] hover:bg-stone-50 transition-colors"
          >
            <Calendar className="size-5 text-[#C4622D]" />
            Add to Calendar
          </button>

          <button
            onClick={() => {
              if (!booking) return;
              const text = `My TripZy booking: PNR ${pnr}\n${flight ? `${flight.origin} → ${flight.destination}` : ""}\n${flight ? formatFlightDate(flight.departureTime) : ""}`;
              downloadBlob(text, `tripzy-eticket-${pnr}.txt`, "text/plain");
            }}
            className="flex flex-col items-center gap-1.5 rounded-xl border border-[#EDE9E3] bg-white p-3 text-xs font-medium text-[#1C1917] hover:bg-stone-50 transition-colors"
          >
            <Download className="size-5 text-[#C4622D]" />
            Download Ticket
          </button>

          <button
            onClick={() => {
              const url = `${window.location.origin}/booking/confirmation/${bookingId}`;
              void navigator.clipboard.writeText(url).then(() => {
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              });
            }}
            className="flex flex-col items-center gap-1.5 rounded-xl border border-[#EDE9E3] bg-white p-3 text-xs font-medium text-[#1C1917] hover:bg-stone-50 transition-colors"
          >
            <ClipboardCopy className="size-5 text-[#C4622D]" />
            {copied ? "Copied!" : "Share"}
          </button>

          <Link
            href="/bookings"
            className="flex flex-col items-center gap-1.5 rounded-xl border border-[#EDE9E3] bg-white p-3 text-xs font-medium text-[#1C1917] hover:bg-stone-50 transition-colors"
          >
            <ExternalLink className="size-5 text-[#C4622D]" />
            My Bookings
          </Link>
        </div>

        <div className="text-center">
          <Link
            href="/flights"
            className="inline-flex items-center gap-2 rounded-lg bg-[#C4622D] px-6 py-3 text-sm font-semibold text-white hover:bg-[#A8521F]"
          >
            Search more flights
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
