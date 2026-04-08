"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export type WishlistFlight = {
  id: string;
  airline: string;
  flightNumber: string;
  origin: string;
  destination: string;
  departureTime: string;
  arrivalTime: string;
  price: number;
  totalSeats: number;
  availableSeats: number;
  class: "ECONOMY" | "BUSINESS" | "FIRST";
  status: "SCHEDULED" | "DELAYED" | "CANCELLED" | "COMPLETED";
  stops: number;
  viaCity: string | null;
};

export type WishlistHotel = {
  id: string;
  name: string;
  city: string;
  country: string;
  address: string;
  rating: number;
  pricePerNight: number;
  availableRooms: number;
  amenities: string[];
  images: string[];
};

export type WishlistItem = {
  id: string;
  type: "FLIGHT" | "HOTEL";
  itemId: string;
  createdAt: string;
  flight: WishlistFlight | null;
  hotel: WishlistHotel | null;
};

export function useWishlist() {
  return useQuery({
    queryKey: ["wishlist"],
    queryFn: async () => {
      const res = await fetch("/api/wishlist");
      if (!res.ok) {
        if (res.status === 401) return { items: [] as WishlistItem[] };
        throw new Error("Failed to load wishlist");
      }
      return res.json() as Promise<{ items: WishlistItem[] }>;
    },
    staleTime: 30_000,
    retry: false,
  });
}

export function useSaveItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ type, itemId }: { type: "FLIGHT" | "HOTEL"; itemId: string }) => {
      const res = await fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, itemId }),
      });
      if (!res.ok) throw new Error("Failed to save item");
      return res.json() as Promise<{ item: { id: string } }>;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["wishlist"] }),
  });
}

export function useRemoveSavedItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/wishlist/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to remove item");
      return res.json();
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["wishlist"] }),
  });
}
