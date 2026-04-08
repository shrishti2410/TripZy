"use client";

import type { SerializedFlight } from "@/lib/api";
import type { RoundTripOffer, FlightRow } from "@/services/travlinq/flights";
import { useQuery } from "@tanstack/react-query";

export type FlightSearchParams = {
  origin?: string | null;
  destination?: string | null;
  date?: string | null;
  passengers?: string | null;
};

export type RoundTripSearchParams = FlightSearchParams & {
  returnDate?: string | null;
};

function buildQueryString(params: FlightSearchParams) {
  const sp = new URLSearchParams();
  if (params.origin) sp.set("origin", params.origin.trim().toUpperCase());
  if (params.destination) sp.set("destination", params.destination.trim().toUpperCase());
  if (params.date) sp.set("date", params.date.trim());
  if (params.passengers) sp.set("passengers", params.passengers.trim());
  return sp.toString();
}

export function useFlightsSearch(params: FlightSearchParams) {
  const origin = params.origin?.trim();
  const destination = params.destination?.trim();
  const date = params.date?.trim();
  const passengers = params.passengers?.trim();

  const enabled = Boolean(origin && destination && date && passengers);

  return useQuery({
    queryKey: ["flights", origin, destination, date, passengers],
    queryFn: async () => {
      const qs = buildQueryString({
        origin: origin!,
        destination: destination!,
        date: date!,
        passengers: passengers!,
      });
      const res = await fetch(`/api/flights?${qs}`);
      const data = (await res.json().catch(() => ({}))) as {
        flights?: SerializedFlight[];
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error ?? "Failed to load flights");
      }
      return data.flights ?? [];
    },
    enabled,
  });
}

export function useRoundTripSameSearch(params: RoundTripSearchParams) {
  const origin = params.origin?.trim();
  const destination = params.destination?.trim();
  const date = params.date?.trim();
  const returnDate = params.returnDate?.trim();
  const passengers = params.passengers?.trim();

  const enabled = Boolean(origin && destination && date && returnDate && passengers);

  return useQuery({
    queryKey: ["flights-rt-same", origin, destination, date, returnDate, passengers],
    queryFn: async () => {
      const qs = new URLSearchParams();
      qs.set("origin", origin!.toUpperCase());
      qs.set("destination", destination!.toUpperCase());
      qs.set("date", date!);
      qs.set("returnDate", returnDate!);
      qs.set("passengers", passengers!);
      qs.set("tripType", "roundtrip_same");
      const res = await fetch(`/api/flights?${qs}`);
      const data = (await res.json().catch(() => ({}))) as {
        roundTrips?: RoundTripOffer[];
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error ?? "Failed to load round trip flights");
      }
      return data.roundTrips ?? [];
    },
    enabled,
  });
}

export function useRoundTripSeparateSearch(params: RoundTripSearchParams) {
  const origin = params.origin?.trim();
  const destination = params.destination?.trim();
  const date = params.date?.trim();
  const returnDate = params.returnDate?.trim();
  const passengers = params.passengers?.trim();

  const enabled = Boolean(origin && destination && date && returnDate && passengers);

  return useQuery({
    queryKey: ["flights-rt-separate", origin, destination, date, returnDate, passengers],
    queryFn: async () => {
      const qs = new URLSearchParams();
      qs.set("origin", origin!.toUpperCase());
      qs.set("destination", destination!.toUpperCase());
      qs.set("date", date!);
      qs.set("returnDate", returnDate!);
      qs.set("passengers", passengers!);
      qs.set("tripType", "roundtrip_separate");
      const res = await fetch(`/api/flights?${qs}`);
      const data = (await res.json().catch(() => ({}))) as {
        outboundFlights?: FlightRow[];
        returnFlights?: FlightRow[];
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error ?? "Failed to load flights");
      }
      return {
        outboundFlights: data.outboundFlights ?? [],
        returnFlights: data.returnFlights ?? [],
      };
    },
    enabled,
  });
}
