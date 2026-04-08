"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export type Review = {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  userName: string;
};

export function useHotelReviews(hotelId: string) {
  return useQuery({
    queryKey: ["reviews", hotelId],
    queryFn: async () => {
      const res = await fetch(`/api/hotels/${hotelId}/reviews`);
      if (!res.ok) throw new Error("Failed to load reviews");
      return res.json() as Promise<{ reviews: Review[] }>;
    },
    staleTime: 30_000,
  });
}

export function useSubmitReview(hotelId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ rating, comment }: { rating: number; comment: string }) => {
      const res = await fetch(`/api/hotels/${hotelId}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating, comment }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Failed to submit review");
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["reviews", hotelId] }),
  });
}
