import { useQuery } from "@tanstack/react-query";
import type { HotelRow } from "@/services/travlinq/hotels";

interface HotelSearchParams {
  city: string;
  checkIn: string;
  checkOut: string;
  rooms: number;
}

export function useHotelsSearch(params: Partial<HotelSearchParams>) {
  const { city, checkIn, checkOut, rooms } = params;
  const enabled = Boolean(city && checkIn && checkOut && rooms);

  return useQuery({
    queryKey: ["hotels", city, checkIn, checkOut, rooms],
    enabled,
    queryFn: async () => {
      const qs = new URLSearchParams({
        city: city!,
        checkIn: checkIn!,
        checkOut: checkOut!,
        rooms: String(rooms!),
      });
      const res = await fetch(`/api/hotels?${qs}`);
      if (!res.ok) throw new Error("Failed to fetch hotels");
      return res.json() as Promise<{ hotels: HotelRow[] }>;
    },
  });
}