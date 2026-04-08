import { jsonError } from "@/lib/api/http";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { bookingIdParamSchema } from "@/lib/validations/apiRoutes";
import { getServerSession } from "next-auth/next";
import { NextResponse } from "next/server";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return jsonError("Unauthorized", 401);
    }

    const raw = await context.params;
    const parsed = bookingIdParamSchema.safeParse(raw);
    if (!parsed.success) {
      return jsonError("Invalid id", 400);
    }

    const booking = await prisma.booking.findUnique({
      where: { id: parsed.data.id },
      include: {
        flight: {
          select: {
            id: true,
            airline: true,
            flightNumber: true,
            origin: true,
            destination: true,
            departureTime: true,
            arrivalTime: true,
            class: true,
            status: true,
          },
        },
      },
    });

    if (!booking) return jsonError("Booking not found", 404);
    if (booking.userId !== session.user.id) return jsonError("Forbidden", 403);

    return NextResponse.json({
      booking: {
        ...booking,
        createdAt: booking.createdAt.toISOString(),
        checkIn: booking.checkIn?.toISOString() ?? null,
        checkOut: booking.checkOut?.toISOString() ?? null,
        passengerDob: booking.passengerDob?.toISOString() ?? null,
        flight: booking.flight
          ? {
              ...booking.flight,
              departureTime: booking.flight.departureTime.toISOString(),
              arrivalTime: booking.flight.arrivalTime.toISOString(),
            }
          : null,
      },
    });
  } catch (e) {
    console.error(e);
    return jsonError("Failed to load booking", 500);
  }
}
