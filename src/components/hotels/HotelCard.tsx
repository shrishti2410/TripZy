"use client";

import { HeartButton } from "@/components/ui/HeartButton";
import Link from "next/link";
import { MapPin, Star, CheckCircle2, Wifi, Dumbbell, UtensilsCrossed, Car, Waves } from "lucide-react";
import { cn } from "@/lib/utils";

interface Hotel {
  id: string;
  name: string;
  city: string;
  country: string;
  address?: string;
  rating: number;
  pricePerNight: number;
  availableRooms: number;
  amenities: string[];
  images: string[];
  freeCancellation?: boolean;
}

interface HotelCardProps {
  hotel: Hotel;
  nights?: number;
  estimatedTotal?: number;
}

const AMENITY_ICONS: Record<string, React.ReactNode> = {
  "WiFi":            <Wifi className="size-3" />,
  "Free WiFi":       <Wifi className="size-3" />,
  "Pool":            <Waves className="size-3" />,
  "Gym":             <Dumbbell className="size-3" />,
  "Fitness Centre":  <Dumbbell className="size-3" />,
  "Restaurant":      <UtensilsCrossed className="size-3" />,
  "Parking":         <Car className="size-3" />,
};

function ratingColor(r: number) {
  if (r >= 4.5) return "bg-emerald-600";
  if (r >= 4.0) return "bg-emerald-500";
  if (r >= 3.5) return "bg-amber-500";
  return "bg-brand-600";
}

function ratingLabel(r: number) {
  if (r >= 4.5) return "Excellent";
  if (r >= 4.0) return "Very Good";
  if (r >= 3.5) return "Good";
  return "Fair";
}

function StarRow({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          className={cn(
            "size-3.5",
            s <= Math.floor(rating) ? "text-amber-400 fill-amber-400" : "text-stone-200",
          )}
        />
      ))}
    </div>
  );
}

const formatINR = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

// Warm placeholder backgrounds
const BG_COLORS = [
  "from-amber-100 to-amber-50",
  "from-orange-100 to-orange-50",
  "from-rose-100 to-rose-50",
  "from-yellow-100 to-yellow-50",
  "from-stone-200 to-stone-100",
];
function hotelBg(id: string) {
  const idx = id.charCodeAt(0) % BG_COLORS.length;
  return BG_COLORS[idx];
}

export function HotelCard({ hotel, nights = 1, estimatedTotal }: HotelCardProps) {
  const freeCancellation = hotel.freeCancellation ?? hotel.amenities.includes("Free Cancellation");

  return (
    <div className="rounded-xl border border-[#EDE9E3] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.06)] hover:shadow-md transition-shadow overflow-hidden">
      <div className="flex flex-col sm:flex-row">
        {/* Photo placeholder */}
        <div
          className={cn(
            "sm:w-52 h-44 sm:h-auto bg-gradient-to-br flex items-center justify-center shrink-0 relative",
            hotelBg(hotel.id),
          )}
        >
          <span className="text-5xl select-none">🏨</span>
          {freeCancellation && (
            <span className="absolute top-2 left-2 rounded-md bg-emerald-600 px-1.5 py-0.5 text-[10px] font-bold text-white uppercase tracking-wide">
              Free Cancel
            </span>
          )}
          <HeartButton type="HOTEL" itemId={hotel.id} className="absolute top-2 right-2" />
          {hotel.availableRooms <= 3 && (
            <span className="absolute bottom-2 left-2 rounded-md bg-red-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
              Only {hotel.availableRooms} left!
            </span>
          )}
        </div>

        {/* Content */}
        <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
          <div>
            {/* Name + rating score */}
            <div className="flex items-start justify-between gap-3 mb-1">
              <div className="min-w-0">
                <h3 className="font-bold text-[#1C1917] text-lg leading-tight">{hotel.name}</h3>
                <div className="flex items-center gap-1.5 text-sm text-[#78716C] mt-0.5">
                  <MapPin className="size-3 shrink-0" />
                  <span className="truncate">{hotel.city}, {hotel.country}</span>
                </div>
              </div>
              <div className="flex flex-col items-center shrink-0">
                <span className={cn("rounded-lg px-2.5 py-1 text-sm font-bold text-white", ratingColor(hotel.rating))}>
                  {hotel.rating.toFixed(1)}
                </span>
                <span className="text-[10px] font-medium text-[#78716C] mt-0.5">{ratingLabel(hotel.rating)}</span>
              </div>
            </div>

            {/* Star rating */}
            <StarRow rating={hotel.rating} />

            {/* Amenities */}
            <div className="flex flex-wrap gap-1.5 mt-3">
              {hotel.amenities.slice(0, 5).map((a) => (
                <span
                  key={a}
                  className="inline-flex items-center gap-1 rounded-full border border-[#EDE9E3] bg-[#FAF8F5] px-2 py-0.5 text-xs text-[#78716C]"
                >
                  {AMENITY_ICONS[a] && <span className="text-[#78716C]">{AMENITY_ICONS[a]}</span>}
                  {a}
                </span>
              ))}
              {hotel.amenities.length > 5 && (
                <span className="text-xs text-[#78716C] px-1 py-0.5">+{hotel.amenities.length - 5} more</span>
              )}
            </div>

            {/* Badges */}
            <div className="flex flex-wrap gap-2 mt-2">
              {freeCancellation && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                  <CheckCircle2 className="size-3.5" />
                  Free Cancellation
                </span>
              )}
            </div>
          </div>

          {/* Price + CTA */}
          <div className="flex items-end justify-between mt-4 pt-3 border-t border-[#EDE9E3]">
            <div>
              <p className="text-2xl font-bold text-[#1C1917] tabular-nums leading-tight">
                {formatINR(hotel.pricePerNight)}
              </p>
              <p className="text-xs text-[#78716C]">per night + taxes</p>
              {nights > 1 && estimatedTotal && (
                <p className="text-xs text-[#78716C] mt-0.5">
                  {formatINR(estimatedTotal)} total · {nights} nights
                </p>
              )}
            </div>
            <Link
              href={`/hotels/${hotel.id}`}
              className="inline-flex items-center justify-center rounded-lg border border-brand-600 px-4 py-2 text-sm font-semibold text-brand-600 transition hover:bg-brand-600 hover:text-white"
            >
              View Rooms
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
