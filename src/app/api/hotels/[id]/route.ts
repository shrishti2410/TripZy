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

    const hotel = await prisma.hotel.findUnique({
      where: { id: parsed.data.id },
      include: { rooms: true },
    });
    if (!hotel) {
      return jsonError("Hotel not found", 404);
    }

    return NextResponse.json({
      hotel: {
        ...hotel,
        createdAt: hotel.createdAt.toISOString(),
        rooms: hotel.rooms.map((r) => ({ ...r })),
      },
    });
  } catch (e) {
    console.error(e);
    return jsonError("Failed to load hotel", 500);
  }
}
