"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export type BookingFlight = {
  id: string;
  airline: string;
  flightNumber: string;
  origin: string;
  destination: string;
  departureTime: string;
  arrivalTime: string;
  class: string;
  status: string;
};

export type BookingHotel = {
  id: string;
  name: string;
  city: string;
  country: string;
  address: string;
  rating: number;
};

export type BookingRoom = {
  id: string;
  roomNumber: string;
  type: string;
  price: number;
};

export type Booking = {
  id: string;
  type: "FLIGHT" | "HOTEL";
  userId: string;
  flightId: string | null;
  flight: BookingFlight | null;
  hotelId: string | null;
  hotel: BookingHotel | null;
  roomId: string | null;
  room: BookingRoom | null;
  checkIn: string | null;
  checkOut: string | null;
  passengers: number;
  totalPrice: number;
  status: "PENDING" | "CONFIRMED" | "CANCELLED";
  paymentStatus: "UNPAID" | "PAID" | "REFUNDED";
  createdAt: string;
};

export function useBookings() {
  return useQuery({
    queryKey: ["bookings"],
    queryFn: async () => {
      const res = await fetch("/api/bookings");
      if (!res.ok) throw new Error("Failed to load bookings");
      return res.json() as Promise<{ bookings: Booking[] }>;
    },
  });
}

export function useCancelBooking() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/bookings/${id}/cancel`, { method: "PATCH" });
      if (!res.ok) throw new Error("Failed to cancel booking");
      return res.json();
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["bookings"] }),
  });
}
