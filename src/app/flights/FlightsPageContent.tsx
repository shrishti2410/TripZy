"use client";

import { FlightCard } from "@/components/flights/FlightCard";
import { FlightSearch } from "@/components/flights/FlightSearch";
import { Input } from "@/components/ui/Input";
import { SkeletonCard } from "@/components/ui/SkeletonCard";
import { useFlightsSearch } from "@/hooks/useFlights";
import { RoundTripResults } from "@/app/flights/RoundTripResults";
import { departureSlotIST, formatInr, type DepartureSlot } from "@/lib/flights";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight, Filter, Plane, SlidersHorizontal } from "lucide-react";
import { useSearchParams, useRouter } from "next/navigation";
import * as React from "react";

type SortKey = "price" | "duration" | "departure";
type FareType = "all" | "regular" | "student" | "senior";

const SLOT_OPTIONS: { value: DepartureSlot | "any"; label: string }[] = [
  { value: "any", label: "Any time" },
  { value: "early", label: "Early (12am–6am)" },
  { value: "morning", label: "Morning (6am–12pm)" },
  { value: "afternoon", label: "Afternoon (12pm–6pm)" },
  { value: "evening", label: "Evening (6pm–12am)" },
];

function generateDateStrip(selectedDate: string): { date: string; label: string; dayLabel: string }[] {
  const base = selectedDate ? new Date(selectedDate) : new Date();
  const days: { date: string; label: string; dayLabel: string }[] = [];
  for (let i = -3; i <= 3; i++) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    const iso = d.toISOString().slice(0, 10);
    const day = d.toLocaleDateString("en-IN", { weekday: "short" });
    const label = d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
    days.push({ date: iso, label, dayLabel: day });
  }
  return days;
}

const selectCls = "h-10 w-full rounded-lg border border-[#D6D0C8] bg-white px-3 text-sm text-[#1C1917] focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20";

export function FlightsPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const params = {
    origin: searchParams.get("origin"),
    destination: searchParams.get("destination"),
    date: searchParams.get("date"),
    passengers: searchParams.get("passengers"),
    returnDate: searchParams.get("returnDate"),
  };
  const isRoundTrip = Boolean(params.returnDate?.trim());
  const hasQuery = Boolean(
    params.origin?.trim() && params.destination?.trim() && params.date?.trim() && params.passengers?.trim(),
  );

  // Only fire the one-way search when not in round trip mode
  const { data: rawFlights, isLoading, isFetching, isError, error } = useFlightsSearch(
    isRoundTrip ? {} : params,
  );
  const flights = rawFlights ?? [];

  const airlines = React.useMemo(() => {
    const s = new Set(flights.map((f) => f.airline));
    return Array.from(s).sort();
  }, [flights]);

  const [sortBy, setSortBy] = React.useState<SortKey>("price");
  const [priceMin, setPriceMin] = React.useState("");
  const [priceMax, setPriceMax] = React.useState("");
  const [airlinesOn, setAirlinesOn] = React.useState<Record<string, boolean>>({});
  const [stopsFilter, setStopsFilter] = React.useState<"any" | "nonstop" | "one">("any");
  const [slotFilter, setSlotFilter] = React.useState<DepartureSlot | "any">("any");
  const [fareType, setFareType] = React.useState<FareType>("all");
  const [filtersOpen, setFiltersOpen] = React.useState(false);

  React.useEffect(() => {
    setAirlinesOn(Object.fromEntries(airlines.map((a) => [a, true])));
  }, [params.origin, params.destination, params.date, params.passengers, airlines.join("|")]);

  const fareMultiplier: Record<FareType, number> = {
    all: 1, regular: 1, student: 0.9, senior: 0.95,
  };

  const processed = React.useMemo(() => {
    let list = [...flights];
    const min = priceMin ? Number(priceMin) : null;
    const max = priceMax ? Number(priceMax) : null;
    if (min !== null && !Number.isNaN(min)) list = list.filter((f) => f.price >= min);
    if (max !== null && !Number.isNaN(max)) list = list.filter((f) => f.price <= max);
    list = list.filter((f) => airlinesOn[f.airline] !== false);
    if (stopsFilter === "nonstop") list = list.filter((f) => (f.stops ?? 0) === 0);
    if (stopsFilter === "one") list = list.filter((f) => (f.stops ?? 0) === 1);
    if (slotFilter !== "any") {
      list = list.filter((f) => departureSlotIST(f.departureTime) === slotFilter);
    }
    list.sort((a, b) => {
      if (sortBy === "price") return a.price - b.price;
      if (sortBy === "duration") {
        const da = new Date(a.arrivalTime).getTime() - new Date(a.departureTime).getTime();
        const db = new Date(b.arrivalTime).getTime() - new Date(b.departureTime).getTime();
        return da - db;
      }
      return new Date(a.departureTime).getTime() - new Date(b.departureTime).getTime();
    });
    return list;
  }, [flights, priceMin, priceMax, airlinesOn, stopsFilter, slotFilter, sortBy]);

  const dateStrip = React.useMemo(
    () => generateDateStrip(params.date ?? ""),
    [params.date],
  );

  function navigateToDate(date: string) {
    const newParams = new URLSearchParams(searchParams.toString());
    newParams.set("date", date);
    router.push(`/flights?${newParams.toString()}`);
  }

  return (
    <div className="min-h-[60vh] bg-[#FAF8F5]">
      {/* Search bar section */}
      <div className="bg-white border-b border-[#EDE9E3] py-6">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FlightSearch />
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {!hasQuery ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#EDE9E3] bg-white py-20 text-center">
            <Plane className="mb-4 size-14 text-brand-300 opacity-80" aria-hidden />
            <p className="text-lg font-semibold text-[#1C1917]">Where would you like to go?</p>
            <p className="mt-2 max-w-md text-sm text-[#78716C]">
              Enter your origin, destination, travel date, and passenger count above.
            </p>
          </div>
        ) : isRoundTrip ? (
          <RoundTripResults
            origin={params.origin!.trim().toUpperCase()}
            destination={params.destination!.trim().toUpperCase()}
            date={params.date!.trim()}
            returnDate={params.returnDate!.trim()}
            passengers={params.passengers!.trim()}
          />
        ) : isLoading || isFetching ? (
          <div className="space-y-4">
            <div className="h-12 w-full animate-pulse rounded-xl bg-stone-100" />
            <div className="space-y-3">
              <SkeletonCard variant="flight" />
              <SkeletonCard variant="flight" />
              <SkeletonCard variant="flight" />
            </div>
          </div>
        ) : isError ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-red-800" role="alert">
            {error instanceof Error ? error.message : "Something went wrong"}
          </div>
        ) : (
          <>
            {/* Date price strip */}
            {hasQuery && params.date && (
              <div className="mb-4 overflow-hidden rounded-xl border border-[#EDE9E3] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.06)]">
                <div className="flex items-center overflow-x-auto">
                  <button className="shrink-0 px-2 py-4 text-[#78716C] hover:text-[#1C1917]">
                    <ChevronLeft className="size-5" />
                  </button>
                  {dateStrip.map(({ date, label, dayLabel }) => {
                    const isSelected = date === params.date;
                    return (
                      <button
                        key={date}
                        onClick={() => navigateToDate(date)}
                        className={cn(
                          "flex shrink-0 flex-col items-center px-5 py-3 text-center transition-colors border-r border-[#EDE9E3] last:border-r-0",
                          isSelected
                            ? "bg-brand-50 text-brand-600"
                            : "hover:bg-stone-50 text-[#1C1917]",
                        )}
                      >
                        <span className="text-[11px] font-medium text-[#78716C]">{dayLabel}</span>
                        <span className={cn("text-sm font-semibold mt-0.5", isSelected ? "text-brand-600" : "text-[#1C1917]")}>
                          {label}
                        </span>
                        {isSelected && flights.length > 0 && (
                          <span className="text-[11px] text-brand-600 font-medium mt-0.5">
                            from {formatInr(Math.min(...flights.map((f) => f.price)))}
                          </span>
                        )}
                      </button>
                    );
                  })}
                  <button className="shrink-0 px-2 py-4 text-[#78716C] hover:text-[#1C1917]">
                    <ChevronRight className="size-5" />
                  </button>
                </div>
              </div>
            )}

            {/* Fare type tabs */}
            <div className="mb-4 flex gap-2 overflow-x-auto">
              {(["all", "regular", "student", "senior"] as FareType[]).map((ft) => (
                <button
                  key={ft}
                  onClick={() => setFareType(ft)}
                  className={cn(
                    "shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
                    fareType === ft
                      ? "border-brand-600 bg-brand-600 text-white"
                      : "border-[#D6D0C8] bg-white text-[#78716C] hover:border-brand-400 hover:text-brand-600",
                  )}
                >
                  {ft === "all" ? "All Fares" : ft === "regular" ? "Regular" : ft === "student" ? "Student" : "Senior Citizen"}
                  {ft !== "all" && (
                    <span className="ml-1.5 text-[10px] opacity-80">
                      {ft === "student" ? "(-10%)" : "(-5%)"}
                    </span>
                  )}
                </button>
              ))}
            </div>

            <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
              {/* Mobile filter toggle */}
              <div className="lg:hidden">
                <button
                  type="button"
                  onClick={() => setFiltersOpen((o) => !o)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#EDE9E3] bg-white px-4 py-2.5 text-sm font-medium text-[#78716C] shadow-[0_1px_3px_rgba(0,0,0,0.06)]"
                >
                  <SlidersHorizontal className="size-4" />
                  {filtersOpen ? "Hide filters" : "Filters & sort"}
                </button>
              </div>

              {/* Sidebar filters */}
              <aside
                className={cn(
                  "w-full shrink-0 space-y-5 rounded-2xl border border-[#EDE9E3] bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.06)] lg:w-60",
                  !filtersOpen && "hidden lg:block",
                )}
              >
                <div className="flex items-center gap-2 border-b border-[#EDE9E3] pb-3">
                  <Filter className="size-4 text-brand-600" />
                  <h2 className="font-semibold text-[#1C1917]">Filters</h2>
                </div>

                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#78716C]">Sort by</p>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortKey)}
                    className={selectCls}
                  >
                    <option value="price">Price (low to high)</option>
                    <option value="duration">Duration (shortest)</option>
                    <option value="departure">Departure (earliest)</option>
                  </select>
                </div>

                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#78716C]">Price (₹)</p>
                  <div className="flex gap-2">
                    <Input placeholder="Min" type="number" value={priceMin}
                      onChange={(e) => setPriceMin(e.target.value)} className="h-9" />
                    <Input placeholder="Max" type="number" value={priceMax}
                      onChange={(e) => setPriceMax(e.target.value)} className="h-9" />
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#78716C]">Stops</p>
                  <div className="flex flex-col gap-2">
                    {([["any", "Any"], ["nonstop", "Non-stop"], ["one", "1 stop"]] as const).map(([value, label]) => (
                      <label key={value} className="flex cursor-pointer items-center gap-2 text-sm text-[#78716C]">
                        <input
                          type="radio"
                          name="stops"
                          checked={stopsFilter === value}
                          onChange={() => setStopsFilter(value)}
                          className="accent-brand-600"
                        />
                        {label}
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#78716C]">Departure (IST)</p>
                  <select
                    value={slotFilter}
                    onChange={(e) => setSlotFilter(e.target.value as DepartureSlot | "any")}
                    className={selectCls}
                  >
                    {SLOT_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                </div>

                {airlines.length > 0 && (
                  <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#78716C]">Airlines</p>
                    <div className="max-h-48 space-y-2 overflow-y-auto pr-1">
                      {airlines.map((a) => (
                        <label key={a} className="flex cursor-pointer items-center gap-2 text-sm text-[#78716C]">
                          <input
                            type="checkbox"
                            checked={airlinesOn[a] !== false}
                            onChange={(e) => setAirlinesOn((prev) => ({ ...prev, [a]: e.target.checked }))}
                            className="rounded border-[#D6D0C8] accent-brand-600"
                          />
                          <span className="truncate">{a}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}
              </aside>

              {/* Results */}
              <div className="min-w-0 flex-1 space-y-3">
                {hasQuery && !isLoading && flights.length > 0 && (
                  <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-[#78716C]">
                    <p>
                      <span className="font-semibold text-[#1C1917]">{processed.length}</span> of{" "}
                      <span className="font-semibold text-[#1C1917]">{flights.length}</span> flights
                      {params.origin && params.destination && (
                        <> · {params.origin} → {params.destination}</>
                      )}
                    </p>
                    {fareType !== "all" && (
                      <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-600">
                        {fareType === "student" ? "Student discount (-10%)" : "Senior Citizen discount (-5%)"}
                      </span>
                    )}
                  </div>
                )}

                {processed.length === 0 ? (
                  <div className="flex flex-col items-center justify-center rounded-2xl border border-[#EDE9E3] bg-white py-16 text-center">
                    <Plane className="mb-3 size-12 text-stone-200" />
                    <p className="font-semibold text-[#1C1917]">No flights found</p>
                    <p className="mt-2 max-w-sm text-sm text-[#78716C]">
                      Try different dates or relax your filters.
                    </p>
                  </div>
                ) : (
                  <ul className="space-y-3">
                    {processed.map((f) => {
                      const discounted = fareMultiplier[fareType] !== 1
                        ? { ...f, price: Math.round(f.price * fareMultiplier[fareType]) }
                        : f;
                      return (
                        <li key={f.id}>
                          <FlightCard flight={discounted} />
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
