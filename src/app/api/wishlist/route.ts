import { jsonError } from "@/lib/api/http";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { NextResponse } from "next/server";
import { z } from "zod";

const saveSchema = z.object({
  type: z.enum(["FLIGHT", "HOTEL"]),
  itemId: z.string().min(1),
});

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return jsonError("Unauthorized", 401);

    const items = await prisma.savedItem.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
    });

    const flightIds = items.filter((i) => i.type === "FLIGHT").map((i) => i.itemId);
    const hotelIds = items.filter((i) => i.type === "HOTEL").map((i) => i.itemId);

    const [flights, hotels] = await Promise.all([
      flightIds.length
        ? prisma.flight.findMany({ where: { id: { in: flightIds } } })
        : [],
      hotelIds.length
        ? prisma.hotel.findMany({ where: { id: { in: hotelIds } } })
        : [],
    ]);

    const flightMap = new Map(flights.map((f) => [f.id, f]));
    const hotelMap = new Map(hotels.map((h) => [h.id, h]));

    return NextResponse.json({
      items: items.map((item) => {
        const flight = item.type === "FLIGHT" ? (flightMap.get(item.itemId) ?? null) : null;
        const hotel = item.type === "HOTEL" ? (hotelMap.get(item.itemId) ?? null) : null;
        return {
          id: item.id,
          type: item.type,
          itemId: item.itemId,
          createdAt: item.createdAt.toISOString(),
          flight: flight
            ? {
                ...flight,
                departureTime: flight.departureTime.toISOString(),
                arrivalTime: flight.arrivalTime.toISOString(),
                createdAt: flight.createdAt.toISOString(),
              }
            : null,
          hotel: hotel
            ? { ...hotel, createdAt: hotel.createdAt.toISOString() }
            : null,
        };
      }),
    });
  } catch (e) {
    console.error(e);
    return jsonError("Failed to load wishlist", 500);
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return jsonError("Unauthorized", 401);

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return jsonError("Invalid JSON body", 400);
    }

    const parsed = saveSchema.safeParse(body);
    if (!parsed.success) return jsonError("Invalid body", 400);

    const { type, itemId } = parsed.data;

    if (type === "FLIGHT") {
      const flight = await prisma.flight.findUnique({ where: { id: itemId }, select: { id: true } });
      if (!flight) return jsonError("Flight not found", 404);
    } else {
      const hotel = await prisma.hotel.findUnique({ where: { id: itemId }, select: { id: true } });
      if (!hotel) return jsonError("Hotel not found", 404);
    }

    const item = await prisma.savedItem.upsert({
      where: { userId_type_itemId: { userId: session.user.id, type, itemId } },
      update: {},
      create: { userId: session.user.id, type, itemId },
    });

    return NextResponse.json({ item: { id: item.id } }, { status: 201 });
  } catch (e) {
    console.error(e);
    return jsonError("Failed to save item", 500);
  }
}
