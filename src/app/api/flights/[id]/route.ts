import { jsonError } from "@/lib/api/http";
import { prisma } from "@/lib/prisma";
import { bookingIdParamSchema } from "@/lib/validations/apiRoutes";
import { NextResponse } from "next/server";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  try {
    const raw = await context.params;
    const parsed = bookingIdParamSchema.safeParse(raw);
    if (!parsed.success) {
      return jsonError("Invalid id", 400);
    }

    const flight = await prisma.flight.findUnique({
      where: { id: parsed.data.id },
    });
    if (!flight) {
      return jsonError("Flight not found", 404);
    }

    return NextResponse.json({
      flight: {
        ...flight,
        departureTime: flight.departureTime.toISOString(),
        arrivalTime: flight.arrivalTime.toISOString(),
        createdAt: flight.createdAt.toISOString(),
      },
    });
  } catch (e) {
    console.error(e);
    return jsonError("Failed to load flight", 500);
  }
}
