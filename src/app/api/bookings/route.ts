import { jsonError, zodErrorResponse } from "@/lib/api/http";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createBookingBodySchema } from "@/lib/validations/apiRoutes";
import { getServerSession } from "next-auth/next";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return jsonError("Unauthorized", 401);
    }

    const bookings = await prisma.booking.findMany({
      where: { userId: session.user.id },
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
        hotel: {
          select: {
            id: true,
            name: true,
            city: true,
            country: true,
            address: true,
            rating: true,
          },
        },
        room: {
          select: {
            id: true,
            roomNumber: true,
            type: true,
            price: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      bookings: bookings.map((b) => ({
        ...b,
        createdAt: b.createdAt.toISOString(),
        checkIn: b.checkIn?.toISOString() ?? null,
        checkOut: b.checkOut?.toISOString() ?? null,
        flight: b.flight
          ? {
              ...b.flight,
              departureTime: b.flight.departureTime.toISOString(),
              arrivalTime: b.flight.arrivalTime.toISOString(),
            }
          : null,
      })),
    });
  } catch (e) {
    console.error(e);
    return jsonError("Failed to list bookings", 500);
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

    const parsed = createBookingBodySchema.safeParse(body);
    if (!parsed.success) return zodErrorResponse(parsed.error);

    const userId = session.user.id;
    const data = parsed.data;

    if (data.type === "FLIGHT") {
      const booking = await prisma.$transaction(async (tx) => {
        const flight = await tx.flight.findUnique({ where: { id: data.flightId } });
        if (!flight) throw new Error("Flight not found");
        if (flight.availableSeats < data.passengers) throw new Error("Not enough seats available");

        await tx.flight.update({
          where: { id: data.flightId },
          data: { availableSeats: { decrement: data.passengers } },
        });

        return tx.booking.create({
          data: {
            userId,
            type: "FLIGHT",
            flightId: data.flightId,
            passengers: data.passengers,
            totalPrice: flight.price * data.passengers,
            status: "PENDING",
            paymentStatus: "UNPAID",
          },
        });
      });

      return NextResponse.json({ booking: { id: booking.id } }, { status: 201 });
    }

    if (data.type === "FLIGHT_EXTERNAL") {
      function genPnr(): string {
        const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
        return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
      }

      const primaryPax = data.passengerDetails[0];
      const pnr = genPnr();

      const booking = await prisma.booking.create({
        data: {
          userId,
          type: "FLIGHT",
          passengers: data.passengers,
          totalPrice: data.totalPrice,
          status: "PENDING",
          paymentStatus: "UNPAID",
          fareType: data.fareType,
          seatNumber: data.seatNumber || null,
          seatPrice: data.seatPrice,
          mealPreference: data.mealPreference || null,
          mealPrice: data.mealPrice,
          extraBaggage: data.extraBaggage,
          baggagePrice: data.baggagePrice,
          insurance: data.insurance,
          insurancePrice: data.insurancePrice,
          priorityBoard: data.priorityBoard,
          priorityPrice: data.priorityPrice,
          addonsTotal: data.addonsTotal,
          promoCode: data.promoCode || null,
          promoDiscount: data.promoDiscount,
          paymentMethod: data.paymentMethod,
          pnr,
          passengerName: primaryPax ? `${primaryPax.firstName} ${primaryPax.lastName}` : null,
          passengerDob: primaryPax?.dob ? new Date(primaryPax.dob) : null,
          passengerPassport: primaryPax?.passportNumber || null,
          externalFlightData: data.externalFlightData,
          passengerDetails: data.passengerDetails,
        },
      });

      console.log(`[Booking] PNR ${pnr} created for ${primaryPax?.email ?? "unknown"} — ${data.paymentMethod}`);

      return NextResponse.json({ booking: { id: booking.id, pnr } }, { status: 201 });
    }

    // HOTEL
    const checkIn = new Date(data.checkIn);
    const checkOut = new Date(data.checkOut);
    if (isNaN(checkIn.getTime()) || isNaN(checkOut.getTime())) {
      return jsonError("Invalid dates", 400);
    }
    if (checkOut <= checkIn) return jsonError("checkOut must be after checkIn", 400);
    const nights = Math.max(1, Math.ceil((checkOut.getTime() - checkIn.getTime()) / 86400000));

    const booking = await prisma.$transaction(async (tx) => {
      const hotel = await tx.hotel.findUnique({ where: { id: data.hotelId } });
      if (!hotel) throw new Error("Hotel not found");
      if (hotel.availableRooms < data.rooms) throw new Error("Not enough rooms available");

      const room = await tx.room.findFirst({
        where: { hotelId: data.hotelId, isAvailable: true },
      });
      if (!room) throw new Error("No available rooms");

      await tx.room.update({ where: { id: room.id }, data: { isAvailable: false } });
      await tx.hotel.update({
        where: { id: data.hotelId },
        data: { availableRooms: { decrement: data.rooms } },
      });

      return tx.booking.create({
        data: {
          userId,
          type: "HOTEL",
          hotelId: data.hotelId,
          roomId: room.id,
          checkIn,
          checkOut,
          passengers: 1,
          totalPrice: hotel.pricePerNight * nights * data.rooms,
          status: "PENDING",
          paymentStatus: "UNPAID",
        },
      });
    });

    return NextResponse.json({ booking: { id: booking.id } }, { status: 201 });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "";
    if (msg.includes("not found") || msg.includes("Not enough") || msg.includes("No available")) {
      return jsonError(msg, 400);
    }
    console.error(e);
    return jsonError("Failed to create booking", 500);
  }
}
