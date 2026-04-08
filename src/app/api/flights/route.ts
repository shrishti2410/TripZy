import { jsonError, zodErrorResponse } from "@/lib/api/http";
import { flightSearchQuerySchema } from "@/lib/validations/apiRoutes";
import { searchFlights, searchRoundTripFlights } from "@/services/travlinq/flights";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    const params = Object.fromEntries(new URL(request.url).searchParams);
    const parsed = flightSearchQuerySchema.safeParse(params);
    if (!parsed.success) {
      return zodErrorResponse(parsed.error);
    }

    const {
      origin,
      destination,
      date,
      passengers,
      class: cabinClass,
      tripType,
      returnDate,
    } = parsed.data;

    const cabinClassTyped = cabinClass as "ECONOMY" | "BUSINESS" | "FIRST" | undefined;

    // Round trip — single combined request (travelType: "B")
    if (tripType === "roundtrip_same" && returnDate) {
      const roundTrips = await searchRoundTripFlights({
        origin,
        destination,
        date,
        returnDate,
        passengers,
        cabinClass: cabinClassTyped,
      });
      return NextResponse.json({ roundTrips });
    }

    // Round trip — two parallel one-way requests (mix & match)
    if (tripType === "roundtrip_separate" && returnDate) {
      const [outboundFlights, returnFlights] = await Promise.all([
        searchFlights({ origin, destination, date, passengers, cabinClass: cabinClassTyped }),
        searchFlights({ origin: destination, destination: origin, date: returnDate, passengers, cabinClass: cabinClassTyped }),
      ]);
      return NextResponse.json({ outboundFlights, returnFlights });
    }

    // One-way (default)
    const flights = await searchFlights({
      origin,
      destination,
      date,
      passengers,
      cabinClass: cabinClassTyped,
    });

    return NextResponse.json({ flights });
  } catch (e) {
    console.error(e);
    return jsonError("Failed to search flights", 500);
  }
}
