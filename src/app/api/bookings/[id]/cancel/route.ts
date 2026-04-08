import { bookingService, isMockDataEnabled, serializeBooking } from "@/lib/api";
import { jsonError } from "@/lib/api/http";
import { authOptions } from "@/lib/auth";
import { bookingIdParamSchema } from "@/lib/validations/apiRoutes";
import { getServerSession } from "next-auth/next";
import { NextResponse } from "next/server";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(_request: Request, context: RouteContext) {
  try {
    if (!isMockDataEnabled()) {
      return jsonError("Booking service unavailable: enable USE_MOCK_DATA=true", 503);
    }

    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return jsonError("Unauthorized", 401);
    }

    const raw = await context.params;
    const parsed = bookingIdParamSchema.safeParse(raw);
    if (!parsed.success) {
      return jsonError("Invalid id", 400);
    }

    const existing = await bookingService.getById(parsed.data.id);
    if (!existing) {
      return jsonError("Booking not found", 404);
    }

    if (existing.userId !== session.user.id) {
      return jsonError("Forbidden", 403);
    }

    const booking = await bookingService.cancel(parsed.data.id);
    return NextResponse.json({ booking: serializeBooking(booking) });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "";
    if (msg === "Booking not found") {
      return jsonError(msg, 404);
    }
    console.error(e);
    return jsonError("Failed to cancel booking", 500);
  }
}
