"use client";

import type { FlightRow } from "@/lib/flights";
import { flightDurationLabel, formatFlightTime, formatInr } from "@/lib/flights";
import { AIRLINES } from "@/data/airlines";
import { cn } from "@/lib/utils";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useBookingStore } from "@/stores/bookingStore";
import { CheckCircle2, Circle } from "lucide-react";

function iataFromAirline(airline: string): string {
  const match = airline.match(/\(([A-Z0-9]{2})\)$/);
  return match ? match[1] : airline.slice(0, 2).toUpperCase();
}

function logoUrl(iata: string): string {
  return AIRLINES[iata]?.logo ?? `https://www.gstatic.com/flights/airline_logos/70px/${iata}.png`;
}

type Props = {
  flight: FlightRow;
  selected: boolean;
  onSelect: () => void;
};

export function CompactFlightCard({ flight, selected, onSelect }: Props) {
  const router = useRouter();
  const setSelectedFlight = useBookingStore((s) => s.setSelectedFlight);
  const duration = flightDurationLabel(flight.departureTime, flight.arrivalTime);
  const stops = flight.stops ?? 0;
  const iata = iataFromAirline(flight.airline);

  const depDay = flight.departureTime.slice(0, 10);
  const arrDay = flight.arrivalTime.slice(0, 10);
  const nextDay = arrDay > depDay;

  const stopsLabel =
    stops === 0
      ? "Non Stop"
      : stops === 1
      ? `1 Stop${flight.viaCity ? ` · ${flight.viaCity}` : ""}`
      : `${stops} Stops`;

  return (
    <div
      className={cn(
        "rounded-xl border-2 bg-white shadow-[0_1px_3px_rgba(0,0,0,0.06)] overflow-hidden transition-all",
        selected
          ? "border-[#C4622D] shadow-[0_0_0_3px_rgba(196,98,45,0.10)]"
          : "border-[#EDE9E3]",
      )}
    >
      <div className="p-3">
        {/* Row 1: Logo + Airline info + Price */}
        <div className="flex items-start gap-2 mb-2.5">
          {/* Logo */}
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#EDE9E3] bg-white overflow-hidden">
            <Image
              src={logoUrl(iata)}
              alt={iata}
              width={28}
              height={28}
              className="object-contain"
              onError={(e) => {
                const target = e.currentTarget as HTMLImageElement;
                target.style.display = "none";
                const parent = target.parentElement;
                if (parent) {
                  parent.classList.add("bg-brand-600");
                  parent.innerHTML = `<span class="text-[9px] font-bold text-white">${iata}</span>`;
                }
              }}
            />
          </div>

          {/* Airline + flight number */}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-[#1C1917] leading-tight truncate">
              {flight.airline.split(" (")[0]}
            </p>
            <p className="text-xs text-[#78716C]">
              {flight.flightNumber} · {flight.class}
            </p>
          </div>

          {/* Price */}
          <div className="shrink-0 text-right">
            <p className="text-base font-bold text-[#1C1917] tabular-nums leading-tight">
              {formatInr(flight.price)}
            </p>
            <p className="text-[10px] text-[#78716C]">per adult</p>
          </div>
        </div>

        {/* Row 2: Route timeline + View link */}
        <div className="flex items-center gap-1.5">
          {/* Departure */}
          <div className="text-center shrink-0">
            <p className="text-lg font-bold text-[#1C1917] tabular-nums leading-none">
              {formatFlightTime(flight.departureTime)}
            </p>
            <p className="text-[11px] font-semibold text-[#78716C] font-mono mt-0.5">
              {flight.origin}
            </p>
          </div>

          {/* Duration bar */}
          <div className="flex flex-col items-center flex-1 px-1 min-w-0">
            <p className="text-[10px] text-[#78716C] mb-0.5">{duration}</p>
            <div className="relative w-full flex items-center">
              <div className="h-px flex-1 bg-[#EDE9E3]" />
              {stops > 0 && (
                <div className="mx-0.5 h-1.5 w-1.5 rounded-full bg-[#78716C] shrink-0" />
              )}
              <div className="h-px flex-1 bg-[#EDE9E3]" />
            </div>
            <p
              className={cn(
                "text-[10px] font-medium mt-0.5",
                stops === 0 ? "text-emerald-600" : "text-amber-600",
              )}
            >
              {stopsLabel}
            </p>
          </div>

          {/* Arrival */}
          <div className="text-center shrink-0">
            <p className="text-lg font-bold text-[#1C1917] tabular-nums leading-none inline-flex items-start gap-0.5">
              {formatFlightTime(flight.arrivalTime)}
              {nextDay && (
                <span className="text-[9px] font-semibold text-amber-600 leading-none mt-0.5">
                  +1
                </span>
              )}
            </p>
            <p className="text-[11px] font-semibold text-[#78716C] font-mono mt-0.5">
              {flight.destination}
            </p>
          </div>

          {/* View link */}
          <button
            onClick={() => {
              setSelectedFlight(flight);
              router.push("/flights/fares");
            }}
            className="shrink-0 ml-1 text-[10px] font-semibold text-brand-600 hover:text-brand-500 hover:underline whitespace-nowrap leading-none"
          >
            View →
          </button>
        </div>
      </div>

      {/* Select button strip */}
      <button
        onClick={onSelect}
        className={cn(
          "flex w-full items-center justify-center gap-1.5 border-t py-2 text-xs font-semibold transition-colors",
          selected
            ? "border-[#C4622D]/30 bg-[#FEF3EE] text-[#C4622D] hover:bg-[#FDE8DC]"
            : "border-[#EDE9E3] bg-[#FAFAF9] text-[#78716C] hover:bg-brand-50 hover:text-brand-600",
        )}
      >
        {selected ? (
          <>
            <CheckCircle2 className="size-3.5 shrink-0" />
            Selected — click to deselect
          </>
        ) : (
          <>
            <Circle className="size-3.5 shrink-0" />
            Select this flight
          </>
        )}
      </button>
    </div>
  );
}
