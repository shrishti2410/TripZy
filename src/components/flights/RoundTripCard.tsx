"use client";

import type { RoundTripOffer } from "@/services/travlinq/flights";
import { flightDurationLabel, formatFlightTime, formatInr } from "@/lib/flights";
import { AIRLINES } from "@/data/airlines";
import { cn } from "@/lib/utils";
import Image from "next/image";
import { ArrowRight, Sparkles } from "lucide-react";

function iataFromAirline(airline: string): string {
  const match = airline.match(/\(([A-Z0-9]{2})\)$/);
  return match ? match[1] : airline.slice(0, 2).toUpperCase();
}

function logoUrl(iata: string): string {
  return AIRLINES[iata]?.logo ?? `https://www.gstatic.com/flights/airline_logos/70px/${iata}.png`;
}

type LegRowProps = {
  label: string;
  flight: RoundTripOffer["outbound"];
};

function LegRow({ label, flight }: LegRowProps) {
  const duration = flightDurationLabel(flight.departureTime, flight.arrivalTime);
  const stops = flight.stops ?? 0;

  const depDay = flight.departureTime.slice(0, 10);
  const arrDay = flight.arrivalTime.slice(0, 10);
  const nextDay = arrDay > depDay;

  const stopsLabel =
    stops === 0
      ? "Non Stop"
      : stops === 1
      ? `1 Stop${flight.viaCity ? ` via ${flight.viaCity}` : ""}`
      : `${stops} Stops`;

  return (
    <div className="flex items-center gap-3 py-2">
      <span className="text-xs font-semibold text-[#78716C] w-4 shrink-0">{label}</span>

      {/* Departure */}
      <div className="text-center min-w-[52px]">
        <p className="text-sm font-bold text-[#1C1917] tabular-nums">
          {formatFlightTime(flight.departureTime)}
        </p>
        <p className="text-[10px] font-semibold text-[#78716C] font-mono">{flight.origin}</p>
      </div>

      {/* Duration bar */}
      <div className="flex flex-col items-center flex-1 px-1">
        <p className="text-[10px] text-[#78716C]">{duration}</p>
        <div className="relative w-full flex items-center my-0.5">
          <div className="h-px flex-1 bg-[#EDE9E3]" />
          {stops > 0 && <div className="mx-1 h-1.5 w-1.5 rounded-full bg-[#78716C] shrink-0" />}
          <div className="h-px flex-1 bg-[#EDE9E3]" />
        </div>
        <p className={cn(
          "text-[10px] font-medium",
          stops === 0 ? "text-emerald-600" : "text-amber-600",
        )}>
          {stopsLabel}
        </p>
      </div>

      {/* Arrival */}
      <div className="text-center min-w-[52px]">
        <p className="text-sm font-bold text-[#1C1917] tabular-nums inline-flex items-start gap-0.5">
          {formatFlightTime(flight.arrivalTime)}
          {nextDay && (
            <span className="text-[9px] font-semibold text-amber-600 leading-none mt-0.5">+1</span>
          )}
        </p>
        <p className="text-[10px] font-semibold text-[#78716C] font-mono">{flight.destination}</p>
      </div>

      {/* Flight number */}
      <p className="hidden sm:block text-[10px] text-[#78716C] min-w-[52px] text-right">
        {flight.flightNumber}
      </p>
    </div>
  );
}

type RoundTripCardProps = {
  offer: RoundTripOffer;
  onSelect?: () => void;
  selected?: boolean;
};

export function RoundTripCard({ offer, onSelect, selected }: RoundTripCardProps) {
  const iata = iataFromAirline(offer.outbound.airline);

  return (
    <div
      className={cn(
        "rounded-xl border bg-white shadow-[0_1px_3px_rgba(0,0,0,0.06)] hover:shadow-md transition-all overflow-hidden",
        selected
          ? "border-brand-600 ring-2 ring-brand-600/20"
          : "border-[#EDE9E3]",
      )}
    >
      <div className="flex flex-col sm:flex-row sm:items-stretch">
        {/* Main content */}
        <div className="flex-1 p-4 lg:p-5">
          {/* Header: logo + airline + badges */}
          <div className="flex items-center gap-3 mb-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#EDE9E3] bg-white shadow-sm overflow-hidden">
              <Image
                src={logoUrl(iata)}
                alt={offer.outbound.airline}
                width={32}
                height={32}
                className="object-contain"
                onError={(e) => {
                  const target = e.currentTarget as HTMLImageElement;
                  target.style.display = "none";
                  const parent = target.parentElement;
                  if (parent) {
                    parent.classList.add("bg-brand-600");
                    parent.innerHTML = `<span class="text-[10px] font-bold text-white">${iata}</span>`;
                  }
                }}
              />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-[#1C1917] leading-tight truncate">
                {offer.isSameCarrier ? offer.outbound.airline.split(" (")[0] : "Multiple Airlines"}
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {offer.bestValue && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                  <Sparkles className="size-2.5" />
                  Best Value
                </span>
              )}
              {offer.isThrough && (
                <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                  Single PNR
                </span>
              )}
            </div>
          </div>

          {/* Divider */}
          <div className="h-px bg-[#EDE9E3] mb-2" />

          {/* Legs */}
          <LegRow label="↗" flight={offer.outbound} />
          <div className="h-px bg-[#EDE9E3] mx-0" />
          <LegRow label="↙" flight={offer.inbound} />
        </div>

        {/* Price + CTA */}
        <div className="flex items-center justify-between gap-4 border-t border-[#EDE9E3] px-4 py-3 sm:flex-col sm:items-end sm:justify-center sm:border-l sm:border-t-0 sm:px-5 sm:min-w-[160px]">
          <div className="text-right">
            <p className="text-[11px] text-[#78716C]">total for 2 legs</p>
            <p className="text-2xl font-bold text-[#1C1917] tabular-nums leading-tight">
              {formatInr(offer.totalPrice)}
            </p>
            <p className="text-[11px] text-[#78716C]">+ taxes</p>
          </div>
          <button
            onClick={onSelect}
            className={cn(
              "inline-flex items-center justify-center gap-1.5 rounded-lg border px-4 py-2 text-sm font-semibold transition",
              selected
                ? "border-brand-600 bg-brand-600 text-white"
                : "border-brand-600 text-brand-600 hover:bg-brand-600 hover:text-white",
            )}
          >
            {selected ? "Selected" : "Select"}
            {!selected && <ArrowRight className="size-3.5" aria-hidden />}
          </button>
        </div>
      </div>
    </div>
  );
}
