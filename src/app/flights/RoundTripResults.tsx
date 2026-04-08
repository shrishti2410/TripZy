"use client";

import * as React from "react";
import type { RoundTripOffer, FlightRow } from "@/services/travlinq/flights";
import { RoundTripCard } from "@/components/flights/RoundTripCard";
import { CompactFlightCard } from "@/components/flights/CompactFlightCard";
import { SkeletonCard } from "@/components/ui/SkeletonCard";
import { formatFlightTime, formatInr } from "@/lib/flights";
import { cn } from "@/lib/utils";
import { useRoundTripSameSearch, useRoundTripSeparateSearch } from "@/hooks/useFlights";
import { ArrowRight, CheckCircle2, Plane } from "lucide-react";

type Tab = "same" | "mix";

type Props = {
  origin: string;
  destination: string;
  date: string;
  returnDate: string;
  passengers: string;
};

// ─── Same Carrier Tab ─────────────────────────────────────────────────────────

function SameCarrierResults({ origin, destination, date, returnDate, passengers, onSwitchToMix }: Props & { onSwitchToMix: () => void }) {
  const { data, isLoading, isError } = useRoundTripSameSearch({
    origin, destination, date, returnDate, passengers,
  });

  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const offers = data ?? [];
  const selected = offers.find((o) => o.id === selectedId) ?? null;

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => <SkeletonCard key={i} variant="flight" />)}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
        Failed to load round trip fares. Please try again.
      </div>
    );
  }

  if (offers.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-[#EDE9E3] bg-white py-16 text-center">
        <Plane className="mb-3 size-12 text-stone-200" />
        <p className="font-semibold text-[#1C1917]">No same-carrier fares available</p>
        <p className="mt-2 text-sm text-[#78716C]">
          No airlines operate both legs on these dates. Try the{" "}
          <button
            className="font-semibold text-brand-600 underline underline-offset-2 hover:text-brand-500"
            onClick={onSwitchToMix}
          >
            Mix &amp; Match
          </button>{" "}
          tab to combine any outbound and return flight.
        </p>
      </div>
    );
  }

  return (
    <div className={selected ? "pb-24" : ""}>
      <p className="text-sm text-[#78716C] mb-4">
        <span className="font-semibold text-[#1C1917]">{offers.length}</span> round trip{" "}
        {offers.length !== 1 ? "fares" : "fare"} found
      </p>
      <div className="space-y-3">
        {offers.map((offer) => (
          <RoundTripCard
            key={offer.id}
            offer={offer}
            selected={selectedId === offer.id}
            onSelect={() => setSelectedId(offer.id === selectedId ? null : offer.id)}
          />
        ))}
      </div>

      {selected && <StickyFooterSame offer={selected} />}
    </div>
  );
}

function StickyFooterSame({ offer }: { offer: RoundTripOffer }) {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#EDE9E3] bg-white shadow-[0_-4px_20px_rgba(0,0,0,0.10)] px-4 py-3">
      <div className="mx-auto max-w-7xl flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-medium text-[#78716C] uppercase tracking-wide mb-0.5">Selected round trip</p>
          <p className="text-sm font-semibold text-[#1C1917] truncate">
            {offer.outbound.airline.split(" (")[0]} ·{" "}
            {offer.outbound.origin} ↔ {offer.outbound.destination}
          </p>
        </div>
        <div className="flex items-center gap-4 shrink-0">
          <div className="text-right">
            <p className="text-[11px] text-[#78716C]">Total (incl. return)</p>
            <p className="text-xl font-bold text-[#1C1917] tabular-nums">{formatInr(offer.totalPrice)}</p>
          </div>
          <button
            className="flex items-center gap-1.5 rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-500 shrink-0"
            onClick={() => {
              window.location.href = `/flights/${offer.outbound.id}?inboundId=${offer.inbound.id}&totalPrice=${offer.totalPrice}`;
            }}
          >
            Continue <ArrowRight className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Mix & Match helpers ──────────────────────────────────────────────────────

function formatColumnDate(dateStr: string): string {
  try {
    return new Date(dateStr + "T00:00:00").toLocaleDateString("en-IN", {
      weekday: "short", day: "numeric", month: "short",
    });
  } catch {
    return dateStr;
  }
}

function NoFlightsPlaceholder() {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-[#EDE9E3] bg-white py-10 text-center">
      <Plane className="mb-2 size-10 text-stone-200" />
      <p className="text-sm font-semibold text-[#1C1917]">No flights found</p>
    </div>
  );
}

type ColumnHeaderProps = {
  step: 1 | 2;
  label: string;
  route: string;
  formattedDate: string;
  count: number;
  isSelected: boolean;
};

function ColumnHeader({ step, label, route, formattedDate, count, isSelected }: ColumnHeaderProps) {
  return (
    <div
      className={cn(
        "sticky top-16 z-10 mb-3 flex items-center gap-2.5 rounded-xl border px-4 py-3 transition-colors",
        isSelected
          ? "border-[#C4622D]/40 bg-[#FEF3EE]"
          : "border-[#EDE9E3] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.06)]",
      )}
    >
      <div
        className={cn(
          "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold",
          isSelected ? "bg-[#C4622D] text-white" : "bg-stone-100 text-[#78716C]",
        )}
      >
        {isSelected ? <CheckCircle2 className="size-4" /> : <span>{step}</span>}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-[#1C1917] leading-tight truncate">
          {label} · {route}
        </p>
        <p className="text-xs text-[#78716C]">
          {formattedDate} · {count} flight{count !== 1 ? "s" : ""}
        </p>
      </div>
    </div>
  );
}

// ─── Mix & Match Tab ──────────────────────────────────────────────────────────

function MixMatchResults({ origin, destination, date, returnDate, passengers }: Props) {
  const { data, isLoading, isError } = useRoundTripSeparateSearch({
    origin, destination, date, returnDate, passengers,
  });

  const [selectedOutbound, setSelectedOutbound] = React.useState<FlightRow | null>(null);
  const [selectedInbound, setSelectedInbound] = React.useState<FlightRow | null>(null);

  const outboundFlights = data?.outboundFlights ?? [];
  const returnFlights = data?.returnFlights ?? [];

  const bothSelected = selectedOutbound !== null && selectedInbound !== null;
  const totalPrice = bothSelected ? selectedOutbound!.price + selectedInbound!.price : 0;

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-3">
          <div className="h-16 w-full animate-pulse rounded-xl bg-stone-100" />
          {[1, 2, 3].map((i) => <SkeletonCard key={i} variant="flight" />)}
        </div>
        <div className="space-y-3">
          <div className="h-16 w-full animate-pulse rounded-xl bg-stone-100" />
          {[1, 2, 3].map((i) => <SkeletonCard key={i} variant="flight" />)}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
        Failed to load flights. Please try again.
      </div>
    );
  }

  const outDate = formatColumnDate(date);
  const retDate = formatColumnDate(returnDate);

  return (
    <div className={bothSelected ? "pb-28" : ""}>
      <p className="text-sm text-[#78716C] mb-4">
        Pick one flight from each column to build your round trip.
      </p>

      {/* Two-column grid */}
      <div className="grid grid-cols-2 gap-4 items-start">
        {/* ── Outbound column ── */}
        <div>
          <ColumnHeader
            step={1}
            label="Outbound"
            route={`${origin}→${destination}`}
            formattedDate={outDate}
            count={outboundFlights.length}
            isSelected={selectedOutbound !== null}
          />

          {outboundFlights.length === 0 ? (
            <NoFlightsPlaceholder />
          ) : (
            <div className="space-y-2">
              {outboundFlights.map((f) => (
                <CompactFlightCard
                  key={f.id}
                  flight={f}
                  selected={selectedOutbound?.id === f.id}
                  onSelect={() =>
                    setSelectedOutbound(selectedOutbound?.id === f.id ? null : f)
                  }
                />
              ))}
            </div>
          )}
        </div>

        {/* ── Return column ── */}
        <div>
          <ColumnHeader
            step={2}
            label="Return"
            route={`${destination}→${origin}`}
            formattedDate={retDate}
            count={returnFlights.length}
            isSelected={selectedInbound !== null}
          />

          {returnFlights.length === 0 ? (
            <NoFlightsPlaceholder />
          ) : (
            <div className="space-y-2">
              {returnFlights.map((f) => (
                <CompactFlightCard
                  key={f.id}
                  flight={f}
                  selected={selectedInbound?.id === f.id}
                  onSelect={() =>
                    setSelectedInbound(selectedInbound?.id === f.id ? null : f)
                  }
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Sticky summary footer */}
      {bothSelected && selectedOutbound && selectedInbound && (
        <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#EDE9E3] bg-white shadow-[0_-4px_20px_rgba(0,0,0,0.10)] px-4 py-3">
          <div className="mx-auto max-w-7xl">
            {/* Top row: two flight summaries */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mb-2">
              <div className="flex items-center gap-1.5 text-sm">
                <CheckCircle2 className="size-4 shrink-0 text-[#C4622D]" />
                <span className="font-semibold text-[#1C1917]">
                  {selectedOutbound.origin}→{selectedOutbound.destination}
                </span>
                <span className="text-[#78716C]">
                  {selectedOutbound.airline.split(" (")[0]}
                </span>
                <span className="font-semibold text-[#1C1917] tabular-nums">
                  {formatFlightTime(selectedOutbound.departureTime)}
                </span>
                <span className="font-semibold text-[#1C1917] tabular-nums">
                  {formatInr(selectedOutbound.price)}
                </span>
              </div>
              <span className="text-[#78716C] font-bold">+</span>
              <div className="flex items-center gap-1.5 text-sm">
                <CheckCircle2 className="size-4 shrink-0 text-[#C4622D]" />
                <span className="font-semibold text-[#1C1917]">
                  {selectedInbound.origin}→{selectedInbound.destination}
                </span>
                <span className="text-[#78716C]">
                  {selectedInbound.airline.split(" (")[0]}
                </span>
                <span className="font-semibold text-[#1C1917] tabular-nums">
                  {formatFlightTime(selectedInbound.departureTime)}
                </span>
                <span className="font-semibold text-[#1C1917] tabular-nums">
                  {formatInr(selectedInbound.price)}
                </span>
              </div>
            </div>
            {/* Bottom row: total + continue */}
            <div className="flex items-center justify-between gap-4">
              <p className="text-sm text-[#78716C]">
                Total:{" "}
                <span className="tabular-nums text-[#78716C]">{formatInr(selectedOutbound.price)}</span>
                {" + "}
                <span className="tabular-nums text-[#78716C]">{formatInr(selectedInbound.price)}</span>
                {" = "}
                <span className="text-lg font-bold text-[#1C1917] tabular-nums">{formatInr(totalPrice)}</span>
              </p>
              <button
                className="flex shrink-0 items-center gap-1.5 rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-500"
                onClick={() => {
                  window.location.href =
                    `/flights/${selectedOutbound.id}?inboundId=${selectedInbound.id}&totalPrice=${totalPrice}&separate=1`;
                }}
              >
                Continue <ArrowRight className="size-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Main export ──────────────────────────────────────────────────────────────

export function RoundTripResults(props: Props) {
  const [tab, setTab] = React.useState<Tab>("same");

  return (
    <div>
      {/* Tab switcher */}
      <div className="mb-5 flex gap-2 overflow-x-auto">
        {([
          ["same", "Same Carrier (Through Fare)"],
          ["mix", "Mix & Match"],
        ] as const).map(([value, label]) => (
          <button
            key={value}
            onClick={() => setTab(value)}
            className={cn(
              "shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
              tab === value
                ? "border-brand-600 bg-brand-600 text-white"
                : "border-[#D6D0C8] bg-white text-[#78716C] hover:border-brand-400 hover:text-brand-600",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "same" ? (
        <SameCarrierResults {...props} onSwitchToMix={() => setTab("mix")} />
      ) : (
        <MixMatchResults {...props} />
      )}
    </div>
  );
}
