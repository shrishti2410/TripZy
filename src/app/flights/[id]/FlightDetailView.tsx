"use client";

import { Badge } from "@/components/ui/Badge";
import { Button, buttonVariants } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { PaymentStep } from "@/components/payments/PaymentStep";
import type { SerializedFlight } from "@/lib/api";
import {
  flightDurationLabel,
  formatFlightDate,
  formatFlightTime,
  formatInr,
} from "@/lib/flights";
import { cn } from "@/lib/utils";
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, MapPin } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import * as React from "react";

const TAX_RATE = 0.18;
const BUSINESS_MULTIPLIER = 2.4;

type SelectedClass = "ECONOMY" | "BUSINESS";

export function FlightDetailView() {
  const params = useParams();
  const router = useRouter();
  const id = typeof params.id === "string" ? params.id : params.id?.[0] ?? "";
  const { data: session, status: sessionStatus } = useSession();

  const [flight, setFlight] = React.useState<SerializedFlight | null>(null);
  const [loadError, setLoadError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [passengers, setPassengers] = React.useState(1);
  const [bookingLoading, setBookingLoading] = React.useState(false);
  const [bookingError, setBookingError] = React.useState<string | null>(null);
  const [step, setStep] = React.useState<"details" | "payment">("details");
  const [bookingId, setBookingId] = React.useState<string | null>(null);
  const [selectedClass, setSelectedClass] = React.useState<SelectedClass>("ECONOMY");

  React.useEffect(() => {
    let cancelled = false;
    async function load() {
      if (!id) return;
      setLoading(true);
      setLoadError(null);
      try {
        const res = await fetch(`/api/flights/${id}`);
        const data = (await res.json().catch(() => ({}))) as {
          flight?: SerializedFlight;
          error?: string;
        };
        if (!res.ok) throw new Error(data.error ?? "Flight not found");
        if (!cancelled) {
          setFlight(data.flight ?? null);
          if (data.flight) {
            setPassengers((p) => Math.min(Math.max(1, p), Math.min(9, data.flight!.availableSeats)));
            if (data.flight.class === "BUSINESS" || data.flight.class === "FIRST") {
              setSelectedClass("BUSINESS");
            }
          }
        }
      } catch (e) {
        if (!cancelled) {
          setLoadError(e instanceof Error ? e.message : "Failed to load");
          setFlight(null);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => { cancelled = true; };
  }, [id]);

  const maxPax = flight ? Math.min(9, flight.availableSeats) : 9;

  React.useEffect(() => {
    if (flight) setPassengers((p) => Math.min(Math.max(1, p), maxPax));
  }, [flight, maxPax]);

  const unitPrice = flight
    ? selectedClass === "BUSINESS"
      ? Math.round(flight.price * BUSINESS_MULTIPLIER)
      : flight.price
    : 0;

  const baseFare = unitPrice * passengers;
  const taxes = Math.round(baseFare * TAX_RATE * 100) / 100;
  const total = Math.round((baseFare + taxes) * 100) / 100;

  async function proceedToBook() {
    if (!flight || !session?.user?.id) return;
    setBookingError(null);
    setBookingLoading(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "FLIGHT", flightId: flight.id, passengers }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        booking?: { id: string };
        error?: string;
        message?: string;
      };
      if (res.status === 401) {
        setBookingError("Please sign in to complete your booking.");
        return;
      }
      if (!res.ok) throw new Error(data.error ?? data.message ?? "Booking failed");
      if (data.booking?.id) {
        setBookingId(data.booking.id);
        setStep("payment");
      }
    } catch (e) {
      setBookingError(e instanceof Error ? e.message : "Booking failed");
    } finally {
      setBookingLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <LoadingSpinner size="lg" label="Loading flight" />
      </div>
    );
  }

  if (loadError || !flight) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="text-lg font-semibold text-[#1C1917]">{loadError ?? "Flight not found"}</p>
        <Link href="/flights" className={cn(buttonVariants({ variant: "primary", size: "md" }), "mt-6 inline-flex")}>
          Back to search
        </Link>
      </div>
    );
  }

  const duration = flightDurationLabel(flight.departureTime, flight.arrivalTime);
  const stops = flight.stops ?? 0;

  if (step === "payment" && bookingId) {
    return (
      <div className="min-h-[60vh] bg-[#FAF8F5] py-8">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h1 className="mb-6 text-xl font-semibold text-[#1C1917]">Complete Payment</h1>
          <PaymentStep
            bookingId={bookingId}
            summary={{
              label: `${flight.airline} ${flight.flightNumber} · ${flight.origin} → ${flight.destination}`,
              date: formatFlightDate(flight.departureTime),
              passengers,
              baseFare,
              taxes,
              total,
            }}
            onSuccess={() => { router.push("/bookings"); router.refresh(); }}
            onBack={() => setStep("details")}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[60vh] bg-[#FAF8F5] py-8">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <Link
          href="/flights"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-[#78716C] hover:text-[#1C1917]"
        >
          <ArrowLeft className="size-4" aria-hidden />
          Back to flights
        </Link>

        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-brand-600">{flight.airline}</p>
                <h1 className="text-2xl font-bold text-[#1C1917]">{flight.flightNumber}</h1>
                <p className="mt-1 text-sm text-[#78716C]">{formatFlightDate(flight.departureTime)}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Badge variant="success">{flight.status}</Badge>
                <Badge variant={stops === 0 ? "success" : "warning"}>
                  {stops === 0 ? "Non Stop" : `${stops} Stop${stops > 1 ? "s" : ""}${flight.viaCity ? ` via ${flight.viaCity}` : ""}`}
                </Badge>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Route */}
            <div className="flex flex-wrap items-center justify-between gap-6 rounded-xl bg-brand-50 p-5 border border-brand-100">
              <div>
                <p className="text-xs font-semibold uppercase text-[#78716C]">From</p>
                <p className="font-mono text-3xl font-bold text-[#1C1917]">{flight.origin}</p>
                <p className="mt-1 text-lg font-semibold text-[#1C1917]">{formatFlightTime(flight.departureTime)}</p>
              </div>
              <div className="flex flex-col items-center gap-1 px-4">
                <span className="text-xs text-[#78716C]">{duration}</span>
                <ArrowRight className="size-6 text-brand-600" aria-hidden />
                {stops > 0 && flight.viaCity && (
                  <span className="text-[11px] text-amber-600 font-medium">via {flight.viaCity}</span>
                )}
              </div>
              <div className="text-right">
                <p className="text-xs font-semibold uppercase text-[#78716C]">To</p>
                <p className="font-mono text-3xl font-bold text-[#1C1917]">{flight.destination}</p>
                <p className="mt-1 text-lg font-semibold text-[#1C1917]">{formatFlightTime(flight.arrivalTime)}</p>
              </div>
            </div>

            {/* Layover info */}
            {stops > 0 && flight.viaCity && (
              <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4">
                <Clock className="size-4 text-amber-600 mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-amber-800">Layover at {flight.viaCity}</p>
                  <p className="text-xs text-amber-700 mt-0.5">
                    This is a {stops}-stop flight with a layover at {flight.viaCity} airport.
                    Allow extra time for connections.
                  </p>
                </div>
              </div>
            )}

            {/* Class selector */}
            <div>
              <p className="mb-3 text-sm font-semibold text-[#1C1917]">Select Class</p>
              <div className="grid grid-cols-2 gap-3">
                <ClassOption
                  label="Economy"
                  price={flight.price}
                  features={["Standard seat", "1 check-in bag (15 kg)", "Meal on request"]}
                  selected={selectedClass === "ECONOMY"}
                  onClick={() => setSelectedClass("ECONOMY")}
                />
                <ClassOption
                  label="Business"
                  price={Math.round(flight.price * BUSINESS_MULTIPLIER)}
                  features={["Lie-flat seat", "2 check-in bags (32 kg)", "Gourmet meal included"]}
                  selected={selectedClass === "BUSINESS"}
                  onClick={() => setSelectedClass("BUSINESS")}
                  highlight
                />
              </div>
            </div>

            {/* Passengers */}
            <div>
              <p className="mb-2 text-sm font-semibold text-[#1C1917]">Passengers</p>
              <Input
                type="number"
                min={1}
                max={maxPax}
                value={String(passengers)}
                onChange={(e) => {
                  const n = parseInt(e.target.value, 10);
                  if (Number.isNaN(n)) return;
                  setPassengers(Math.min(maxPax, Math.max(1, n)));
                }}
                className="max-w-[120px]"
              />
              <p className="mt-1 text-xs text-[#78716C]">Up to {maxPax} seats available (max 9 per booking).</p>
            </div>

            {/* Price breakdown */}
            <div className="rounded-xl border border-[#EDE9E3] bg-[#FAF8F5] p-5">
              <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-[#78716C]">Price breakdown</h2>
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-[#78716C]">
                    Base fare ({formatInr(unitPrice)} × {passengers})
                  </dt>
                  <dd className="font-medium text-[#1C1917]">{formatInr(baseFare)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#78716C]">Taxes & fees (18% GST)</dt>
                  <dd className="font-medium text-[#1C1917]">{formatInr(taxes)}</dd>
                </div>
                <div className="flex justify-between border-t border-[#EDE9E3] pt-3 text-base">
                  <dt className="font-semibold text-[#1C1917]">Total</dt>
                  <dd className="font-bold text-brand-600">{formatInr(total)}</dd>
                </div>
              </dl>
            </div>

            {bookingError && (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 border border-red-200">
                {bookingError}
              </p>
            )}

            {sessionStatus === "unauthenticated" && (
              <p className="text-sm text-[#78716C]">
                <Link href="/login" className="font-semibold text-brand-600 hover:underline">
                  Sign in
                </Link>{" "}
                to proceed with booking.
              </p>
            )}

            <Button
              variant="primary"
              size="lg"
              className="w-full sm:w-auto"
              loading={bookingLoading || sessionStatus === "loading"}
              disabled={
                sessionStatus === "loading" ||
                sessionStatus !== "authenticated" ||
                flight.availableSeats < 1
              }
              onClick={() => void proceedToBook()}
            >
              Proceed to Book
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function ClassOption({
  label,
  price,
  features,
  selected,
  onClick,
  highlight,
}: {
  label: string;
  price: number;
  features: string[];
  selected: boolean;
  onClick: () => void;
  highlight?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "relative rounded-xl border-2 p-4 text-left transition-all",
        selected
          ? "border-brand-600 bg-brand-50"
          : "border-[#EDE9E3] bg-white hover:border-brand-300",
        highlight && !selected && "border-[#D6D0C8]",
      )}
    >
      {highlight && (
        <span className="absolute -top-2.5 left-3 rounded-full bg-brand-600 px-2 py-0.5 text-[10px] font-bold text-white uppercase tracking-wide">
          Popular
        </span>
      )}
      <p className="text-sm font-bold text-[#1C1917]">{label}</p>
      <p className="mt-1 text-lg font-bold text-brand-600">{formatInr(price)}</p>
      <p className="text-xs text-[#78716C] mb-2">per adult</p>
      <ul className="space-y-1">
        {features.map((f) => (
          <li key={f} className="flex items-center gap-1.5 text-xs text-[#78716C]">
            <CheckCircle2 className="size-3 text-emerald-500 shrink-0" />
            {f}
          </li>
        ))}
      </ul>
      {selected && (
        <div className="absolute top-3 right-3">
          <div className="h-4 w-4 rounded-full bg-brand-600 flex items-center justify-center">
            <div className="h-1.5 w-1.5 rounded-full bg-white" />
          </div>
        </div>
      )}
    </button>
  );
}
