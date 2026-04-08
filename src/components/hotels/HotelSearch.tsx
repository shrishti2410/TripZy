"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, MapPin, Calendar, Users } from "lucide-react";

interface HotelSearchProps {
  defaultCity?: string;
  defaultCheckIn?: string;
  defaultCheckOut?: string;
  defaultRooms?: number;
}

const inputCls = "w-full h-11 rounded-lg border border-[#D6D0C8] bg-white pl-9 pr-3 text-sm text-[#1C1917] placeholder:text-[#78716C] focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20";

export function HotelSearch({
  defaultCity = "",
  defaultCheckIn = "",
  defaultCheckOut = "",
  defaultRooms = 1,
}: HotelSearchProps) {
  const router = useRouter();
  const today = new Date().toISOString().split("T")[0];
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split("T")[0];

  const [city, setCity] = useState(defaultCity);
  const [checkIn, setCheckIn] = useState(defaultCheckIn || today);
  const [checkOut, setCheckOut] = useState(defaultCheckOut || tomorrow);
  const [rooms, setRooms] = useState(defaultRooms);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!city || !checkIn || !checkOut) return;
    router.push(
      `/hotels?city=${encodeURIComponent(city)}&checkIn=${checkIn}&checkOut=${checkOut}&rooms=${rooms}`,
    );
  };

  return (
    <form onSubmit={handleSearch} className="rounded-2xl border border-[#EDE9E3] bg-white p-4 shadow-[0_1px_3px_rgba(0,0,0,0.06)]">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {/* City */}
        <div className="lg:col-span-1">
          <label className="block text-xs font-medium text-[#78716C] mb-1">Destination City</label>
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-[#78716C]" />
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Mumbai, Goa, Delhi…"
              required
              className={inputCls}
            />
          </div>
        </div>

        {/* Check-in */}
        <div>
          <label className="block text-xs font-medium text-[#78716C] mb-1">Check-in</label>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-[#78716C]" />
            <input
              type="date"
              value={checkIn}
              min={today}
              onChange={(e) => setCheckIn(e.target.value)}
              required
              className={inputCls}
            />
          </div>
        </div>

        {/* Check-out */}
        <div>
          <label className="block text-xs font-medium text-[#78716C] mb-1">Check-out</label>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-[#78716C]" />
            <input
              type="date"
              value={checkOut}
              min={checkIn || today}
              onChange={(e) => setCheckOut(e.target.value)}
              required
              className={inputCls}
            />
          </div>
        </div>

        {/* Rooms + Search */}
        <div className="flex gap-2 items-end">
          <div className="flex-1">
            <label className="block text-xs font-medium text-[#78716C] mb-1">Rooms</label>
            <div className="relative">
              <Users className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-[#78716C]" />
              <input
                type="number"
                value={rooms}
                min={1}
                max={10}
                onChange={(e) => setRooms(Number(e.target.value))}
                className={inputCls}
              />
            </div>
          </div>
          <button
            type="submit"
            className="flex h-11 items-center gap-2 rounded-lg bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-500 active:bg-brand-700 transition shrink-0"
          >
            <Search className="size-4" />
            Search
          </button>
        </div>
      </div>
    </form>
  );
}
