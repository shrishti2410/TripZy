"use client";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardFooter } from "@/components/ui/Card";
import type { Booking } from "@/hooks/useBookings";
import { flightDurationLabel, formatFlightDate, formatFlightTime, formatInr } from "@/lib/flights";
import { ArrowRight, Building2, Calendar, MapPin, Plane, Users } from "lucide-react";

function statusVariant(s: Booking["status"]) {
  if (s === "CONFIRMED") return "success" as const;
  if (s === "CANCELLED") return "danger" as const;
  return "warning" as const;
}

function paymentVariant(p: Booking["paymentStatus"]) {
  if (p === "PAID") return "warning" as const;
  if (p === "REFUNDED") return "info" as const;
  return "default" as const;
}

type Props = {
  booking: Booking;
  onCancel: (id: string) => void;
  cancelling: boolean;
};

export function BookingCard({ booking, onCancel, cancelling }: Props) {
  return (
    <Card className="overflow-hidden">
      <CardContent className="p-0">
        <div className="p-4 lg:p-5">
          {booking.type === "FLIGHT" ? (
            <FlightDetails booking={booking} />
          ) : (
            <HotelDetails booking={booking} />
          )}
        </div>
      </CardContent>
      <CardFooter className="flex-wrap justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={statusVariant(booking.status)}>{booking.status}</Badge>
          <Badge variant={paymentVariant(booking.paymentStatus)}>{booking.paymentStatus}</Badge>
          <span className="text-xs text-[#78716C]">
            Booked {formatFlightDate(booking.createdAt)}
          </span>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-xs text-[#78716C]">Total</p>
            <p className="text-lg font-bold text-brand-600">
              {formatInr(booking.totalPrice)}
            </p>
          </div>
          {booking.status === "CONFIRMED" && (
            <Button
              variant="danger"
              size="sm"
              loading={cancelling}
              onClick={() => onCancel(booking.id)}
            >
              Cancel
            </Button>
          )}
        </div>
      </CardFooter>
    </Card>
  );
}

function FlightDetails({ booking }: { booking: Booking }) {
  const f = booking.flight;
  if (!f) return null;
  const duration = flightDurationLabel(f.departureTime, f.arrivalTime);

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm">
          <Plane className="size-5" aria-hidden />
        </div>
        <div>
          <p className="font-semibold text-[#1C1917]">{f.airline}</p>
          <p className="text-xs text-[#78716C]">
            {f.flightNumber} · {f.class}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <span className="font-mono text-xl font-bold text-[#1C1917]">{f.origin}</span>
        <ArrowRight className="size-4 shrink-0 text-brand-600" aria-hidden />
        <span className="font-mono text-xl font-bold text-[#1C1917]">
          {f.destination}
        </span>
        <span className="text-sm text-[#78716C]">· {duration}</span>
      </div>

      <div className="flex flex-wrap gap-6 border-t border-[#EDE9E3] pt-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-[#78716C]">Depart</p>
          <p className="font-semibold text-[#1C1917]">
            {formatFlightTime(f.departureTime)}
          </p>
          <p className="text-xs text-[#78716C]">{formatFlightDate(f.departureTime)}</p>
        </div>
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-[#78716C]">Arrive</p>
          <p className="font-semibold text-[#1C1917]">
            {formatFlightTime(f.arrivalTime)}
          </p>
          <p className="text-xs text-[#78716C]">{formatFlightDate(f.arrivalTime)}</p>
        </div>
        <div className="flex items-center gap-1.5 text-[#78716C]">
          <Users className="size-4 text-brand-600" aria-hidden />
          <span className="text-sm">
            <span className="font-semibold text-[#1C1917]">{booking.passengers}</span>{" "}
            passenger{booking.passengers !== 1 ? "s" : ""}
          </span>
        </div>
      </div>
    </div>
  );
}

function HotelDetails({ booking }: { booking: Booking }) {
  const h = booking.hotel;
  if (!h) return null;

  const nights =
    booking.checkIn && booking.checkOut
      ? Math.max(
          1,
          Math.ceil(
            (new Date(booking.checkOut).getTime() - new Date(booking.checkIn).getTime()) / 86400000,
          ),
        )
      : null;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm">
          <Building2 className="size-5" aria-hidden />
        </div>
        <div>
          <p className="font-semibold text-[#1C1917]">{h.name}</p>
          <div className="flex items-center gap-1 text-xs text-[#78716C]">
            <MapPin className="size-3" aria-hidden />
            <span>
              {h.city}, {h.country}
            </span>
          </div>
        </div>
      </div>

      {booking.room && (
        <p className="text-sm text-[#78716C]">
          Room {booking.room.roomNumber} · {booking.room.type}
        </p>
      )}

      <div className="flex flex-wrap gap-6 border-t border-[#EDE9E3] pt-3">
        {booking.checkIn && (
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-[#78716C]">Check-in</p>
            <p className="font-semibold text-[#1C1917]">
              {formatFlightDate(booking.checkIn)}
            </p>
          </div>
        )}
        {booking.checkOut && (
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-[#78716C]">Check-out</p>
            <p className="font-semibold text-[#1C1917]">
              {formatFlightDate(booking.checkOut)}
            </p>
          </div>
        )}
        {nights && (
          <div className="flex items-center gap-1.5 text-[#78716C]">
            <Calendar className="size-4 text-brand-600" aria-hidden />
            <span className="text-sm">
              <span className="font-semibold text-[#1C1917]">{nights}</span> night
              {nights !== 1 ? "s" : ""}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
