"use client";

import { useSearchParams } from "next/navigation";
import { useState, useMemo } from "react";
import { HotelSearch } from "@/components/hotels/HotelSearch";
import { HotelCard } from "@/components/hotels/HotelCard";
import { SkeletonCard } from "@/components/ui/SkeletonCard";
import { useHotelsSearch } from "@/hooks/useHotels";
import { SlidersHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";

export function HotelsPageContent() {
  const sp = useSearchParams();
  const city = sp.get("city") ?? "";
  const checkIn = sp.get("checkIn") ?? "";
  const checkOut = sp.get("checkOut") ?? "";
  const rooms = Number(sp.get("rooms") ?? 1);

  const { data, isLoading, error } = useHotelsSearch({ city, checkIn, checkOut, rooms });

  const [sortBy, setSortBy] = useState<"price" | "rating">("price");
  const [maxPrice, setMaxPrice] = useState(50000);
  const [minStars, setMinStars] = useState(0);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const nights = useMemo(() => {
    if (!checkIn || !checkOut) return 1;
    const diff = new Date(checkOut).getTime() - new Date(checkIn).getTime();
    return Math.max(1, Math.round(diff / 86400000));
  }, [checkIn, checkOut]);

  const sorted = useMemo(() => {
    if (!data?.hotels) return [];
    return [...data.hotels]
      .filter((h) => h.pricePerNight <= maxPrice && h.rating >= minStars)
      .sort((a, b) =>
        sortBy === "price"
          ? a.pricePerNight - b.pricePerNight
          : b.rating - a.rating,
      );
  }, [data, sortBy, maxPrice, minStars]);

  const hasSearch = city && checkIn && checkOut;

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      {/* Search hero */}
      <div className="bg-white border-b border-[#EDE9E3] py-6">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <HotelSearch
            defaultCity={city}
            defaultCheckIn={checkIn}
            defaultCheckOut={checkOut}
            defaultRooms={rooms}
          />
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        {!hasSearch && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#EDE9E3] bg-white py-20 text-center">
            <span className="text-5xl mb-4 block">🏨</span>
            <h2 className="text-xl font-semibold text-[#1C1917] mb-2">Search for hotels</h2>
            <p className="text-[#78716C] text-sm">Enter a city and dates to find available hotels</p>
          </div>
        )}

        {hasSearch && (
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
            {/* Mobile filter toggle */}
            <div className="lg:hidden">
              <button
                onClick={() => setFiltersOpen((o) => !o)}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#EDE9E3] bg-white px-4 py-2.5 text-sm font-medium text-[#78716C] shadow-[0_1px_3px_rgba(0,0,0,0.06)]"
              >
                <SlidersHorizontal className="size-4" />
                {filtersOpen ? "Hide filters" : "Filters"}
              </button>
            </div>

            {/* Sidebar filters */}
            <aside
              className={cn(
                "w-full shrink-0 space-y-5 rounded-2xl border border-[#EDE9E3] bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.06)] lg:w-56 lg:sticky lg:top-24",
                !filtersOpen && "hidden lg:block",
              )}
            >
              <div className="flex items-center gap-2 border-b border-[#EDE9E3] pb-3">
                <SlidersHorizontal className="size-4 text-brand-600" />
                <h2 className="font-semibold text-[#1C1917]">Filters</h2>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-[#78716C] mb-2">Sort by</label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as "price" | "rating")}
                  className="h-10 w-full rounded-lg border border-[#D6D0C8] bg-white px-3 text-sm text-[#1C1917] focus:border-brand-600 focus:outline-none"
                >
                  <option value="price">Price: Low to High</option>
                  <option value="rating">Rating: High to Low</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-[#78716C] mb-2">
                  Max price/night: ₹{maxPrice.toLocaleString("en-IN")}
                </label>
                <input
                  type="range"
                  min={1000}
                  max={50000}
                  step={500}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full accent-brand-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-[#78716C] mb-2">Min star rating</label>
                <div className="flex gap-1">
                  {[0, 3, 4, 5].map((s) => (
                    <button
                      key={s}
                      onClick={() => setMinStars(s)}
                      className={cn(
                        "flex-1 rounded-lg py-1.5 text-xs font-medium transition-colors border",
                        minStars === s
                          ? "border-brand-600 bg-brand-600 text-white"
                          : "border-[#EDE9E3] bg-white text-[#78716C] hover:border-brand-300",
                      )}
                    >
                      {s === 0 ? "All" : `${s}★+`}
                    </button>
                  ))}
                </div>
              </div>
            </aside>

            {/* Results */}
            <div className="flex-1">
              {isLoading && (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => <SkeletonCard key={i} variant="hotel" />)}
                </div>
              )}

              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                  Failed to load hotels. Please try again.
                </div>
              )}

              {!isLoading && !error && sorted.length === 0 && (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-[#EDE9E3] bg-white py-20 text-center">
                  <span className="text-5xl mb-4 block">😔</span>
                  <h2 className="text-xl font-semibold text-[#1C1917] mb-2">No hotels found</h2>
                  <p className="text-[#78716C] text-sm">Try a different city or date range</p>
                </div>
              )}

              {!isLoading && sorted.length > 0 && (
                <>
                  <p className="text-sm text-[#78716C] mb-4">
                    <span className="font-semibold text-[#1C1917]">{sorted.length}</span>{" "}
                    hotel{sorted.length !== 1 ? "s" : ""} found in{" "}
                    <span className="font-semibold text-[#1C1917]">{city}</span>
                    {nights > 1 && <> · {nights} nights</>}
                  </p>
                  <div className="space-y-4">
                    {sorted.map((h) => (
                      <HotelCard key={h.id} hotel={h} nights={h.nights} estimatedTotal={h.estimatedTotal} />
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
