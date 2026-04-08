import { jsonError, zodErrorResponse } from "@/lib/api/http";
import { hotelSearchQuerySchema } from "@/lib/validations/apiRoutes";
import { searchHotels } from "@/services/travlinq/hotels";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    const params = Object.fromEntries(new URL(request.url).searchParams);
    const parsed = hotelSearchQuerySchema.safeParse(params);
    if (!parsed.success) {
      return zodErrorResponse(parsed.error);
    }

    const { city, checkIn, checkOut, rooms } = parsed.data;

    const hotels = await searchHotels({
      city,
      checkIn,
      checkOut,
      guests: rooms,
    });

    return NextResponse.json({ hotels });
  } catch (e) {
    console.error(e);
    return jsonError("Failed to search hotels", 500);
  }
}
