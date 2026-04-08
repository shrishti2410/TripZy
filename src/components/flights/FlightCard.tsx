"use client";

import { Badge } from "@/components/ui/Badge";
import { HeartButton } from "@/components/ui/HeartButton";
import { cn } from "@/lib/utils";
import {
  flightDurationLabel,
  formatFlightDate,
  formatFlightTime,
  formatInr,
  type FlightRow,
} from "@/lib/flights";
import { AIRLINES } from "@/data/airlines";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useBookingStore } from "@/stores/bookingStore";

/** Extract IATA code from strings like "IndiGo (6E)" → "6E", or return raw if no parens. */
function iataFromAirline(airline: string): string {
  const match = airline.match(/\(([A-Z0-9]{2})\)$/);
  return match ? match[1] : airline.slice(0, 2).toUpperCase();
}

function logoUrl(iata: string): string {
  return AIRLINES[iata]?.logo ?? `https://www.gstatic.com/flights/airline_logos/70px/${iata}.png`;
}

function classBadgeVariant(c: FlightRow["class"]) {
  if (c === "FIRST") return "warning" as const;
  if (c === "BUSINESS") return "info" as const;
  return "default" as const;
}

type FlightCardProps = {
  flight: FlightRow;
};

export function FlightCard({ flight }: FlightCardProps) {
  const router = useRouter();
  const setSelectedFlight = useBookingStore((s) => s.setSelectedFlight);
  const duration = flightDurationLabel(flight.departureTime, flight.arrivalTime);
  const stops = flight.stops ?? 0;
  const iata = iataFromAirline(flight.airline);

  const depDay = flight.departureTime.slice(0, 10);
  const arrDay = flight.arrivalTime.slice(0, 10);
  const nextDay = arrDay > depDay;

  const stopsLabel = stops === 0
    ? "Non Stop"
    : stops === 1
    ? `1 Stop${flight.viaCity ? ` via ${flight.viaCity}` : ""}`
    : `${stops} Stops`;

  return (
    <div className="rounded-xl border border-[#EDE9E3] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.06)] hover:shadow-md transition-shadow overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-stretch">
        {/* Main content */}
        <div className="flex flex-1 items-center gap-4 p-4 lg:p-5">
          {/* Airline logo */}
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#EDE9E3] bg-white shadow-sm overflow-hidden">
            <Image
              src={logoUrl(iata)}
              alt={flight.airline}
              width={40}
              height={40}
              className="object-contain"
              onError={(e) => {
                const target = e.currentTarget as HTMLImageElement;
                target.style.display = "none";
                const parent = target.parentElement;
                if (parent) {
                  parent.classList.add("bg-brand-600");
                  parent.innerHTML = `<span class="text-xs font-bold text-white">${iata}</span>`;
                }
              }}
            />
          </div>

          {/* Airline name + class */}
          <div className="hidden md:block min-w-[120px]">
            <p className="text-sm font-semibold text-[#1C1917] leading-tight">{flight.airline}</p>
            <p className="text-xs text-[#78716C] mt-0.5">{flight.flightNumber}</p>
            <Badge variant={classBadgeVariant(flight.class)} className="mt-1 text-[10px] py-0">
              {flight.class}
            </Badge>
          </div>

          {/* Route + times */}
          <div className="flex flex-1 items-center gap-3">
            {/* Departure */}
            <div className="text-center">
              <p className="text-xl font-bold text-[#1C1917] tabular-nums">
                {formatFlightTime(flight.departureTime)}
              </p>
              <p className="text-xs font-semibold text-[#78716C] font-mono">{flight.origin}</p>
            </div>

            {/* Duration + stops */}
            <div className="flex flex-col items-center flex-1 px-2">
              <p className="text-xs text-[#78716C] mb-1">{duration}</p>
              <div className="relative w-full flex items-center">
                <div className="h-px flex-1 bg-[#EDE9E3]" />
                {stops > 0 && (
                  <div className="mx-1 h-2 w-2 rounded-full bg-[#78716C] shrink-0" />
                )}
                <div className="h-px flex-1 bg-[#EDE9E3]" />
              </div>
              <p className={cn(
                "text-xs mt-1 font-medium",
                stops === 0 ? "text-emerald-600" : "text-amber-600",
              )}>
                {stopsLabel}
              </p>
            </div>

            {/* Arrival */}
            <div className="text-center">
              <p className="text-xl font-bold text-[#1C1917] tabular-nums inline-flex items-start gap-1">
                {formatFlightTime(flight.arrivalTime)}
                {nextDay && (
                  <span className="text-[10px] font-semibold text-amber-600 leading-none mt-0.5">+1</span>
                )}
              </p>
              <p className="text-xs font-semibold text-[#78716C] font-mono">{flight.destination}</p>
            </div>
          </div>

          {/* Date (hidden on very small) */}
          <div className="hidden lg:block text-center min-w-[80px]">
            <p className="text-xs text-[#78716C]">{formatFlightDate(flight.departureTime)}</p>
          </div>
        </div>

        {/* Price + CTA */}
        <div className="flex items-center justify-between gap-4 border-t border-[#EDE9E3] px-4 py-3 sm:flex-col sm:items-end sm:justify-center sm:border-l sm:border-t-0 sm:px-5 sm:min-w-[160px]">
          <div className="flex items-start justify-between gap-2 sm:flex-col sm:items-end sm:gap-1 w-full sm:w-auto">
            <div className="text-right">
              <p className="text-[11px] text-[#78716C]">per adult</p>
              <p className="text-2xl font-bold text-[#1C1917] tabular-nums leading-tight">
                {formatInr(flight.price)}
              </p>
              <p className="text-[11px] text-[#78716C]">+ taxes</p>
            </div>
            <HeartButton type="FLIGHT" itemId={flight.id} className="sm:hidden" />
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setSelectedFlight(flight);
                router.push("/flights/fares");
              }}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-brand-600 px-4 py-2 text-sm font-semibold text-brand-600 transition hover:bg-brand-600 hover:text-white"
            >
              View Fares
              <ArrowRight className="size-3.5" aria-hidden />
            </button>
            <HeartButton type="FLIGHT" itemId={flight.id} className="hidden sm:flex" />
          </div>
        </div>
      </div>
    </div>
  );
}
