import { jsonError } from "@/lib/api/http";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { NextResponse } from "next/server";
import { z } from "zod";

const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(10, "Comment must be at least 10 characters").max(1000),
});

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;

    const reviews = await prisma.review.findMany({
      where: { hotelId: id },
      include: { user: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      reviews: reviews.map((r) => ({
        id: r.id,
        rating: r.rating,
        comment: r.comment,
        createdAt: r.createdAt.toISOString(),
        userName: r.user.name ?? "Guest",
      })),
    });
  } catch (e) {
    console.error(e);
    return jsonError("Failed to load reviews", 500);
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return jsonError("Unauthorized", 401);

    const { id: hotelId } = await params;

    // Only users who completed a stay at this hotel can review
    const completedStay = await prisma.booking.findFirst({
      where: {
        userId: session.user.id,
        hotelId,
        type: "HOTEL",
        status: "CONFIRMED",
        paymentStatus: "PAID",
      },
    });
    if (!completedStay) {
      return jsonError("You can only review hotels where you have completed a paid stay.", 403);
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return jsonError("Invalid JSON body", 400);
    }

    const parsed = reviewSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.errors[0]?.message ?? "Validation failed", 400);
    }

    const review = await prisma.review.upsert({
      where: { userId_hotelId: { userId: session.user.id, hotelId } },
      update: { rating: parsed.data.rating, comment: parsed.data.comment },
      create: {
        userId: session.user.id,
        hotelId,
        rating: parsed.data.rating,
        comment: parsed.data.comment,
      },
    });

    return NextResponse.json(
      { review: { id: review.id, rating: review.rating, comment: review.comment } },
      { status: 201 },
    );
  } catch (e) {
    console.error(e);
    return jsonError("Failed to submit review", 500);
  }
}
