import { jsonError } from "@/lib/api/http";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { bookingIdParamSchema } from "@/lib/validations/apiRoutes";
import { getServerSession } from "next-auth/next";
import { NextResponse } from "next/server";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(_request: Request, context: RouteContext) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return jsonError("Unauthorized", 401);

    const raw = await context.params;
    const parsed = bookingIdParamSchema.safeParse(raw);
    if (!parsed.success) return jsonError("Invalid id", 400);

    const booking = await prisma.booking.findUnique({
      where: { id: parsed.data.id },
    });
    if (!booking) return jsonError("Booking not found", 404);
    if (booking.userId !== session.user.id) return jsonError("Forbidden", 403);
    if (booking.paymentStatus === "PAID") return jsonError("Already paid", 409);

    const updated = await prisma.booking.update({
      where: { id: parsed.data.id },
      data: { paymentStatus: "PAID", status: "CONFIRMED" },
    });

    return NextResponse.json({
      booking: {
        id: updated.id,
        pnr: updated.pnr,
        paymentStatus: updated.paymentStatus,
        status: updated.status,
      },
    });
  } catch (e) {
    console.error(e);
    return jsonError("Payment failed", 500);
  }
}
