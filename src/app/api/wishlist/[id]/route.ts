import { jsonError } from "@/lib/api/http";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { NextResponse } from "next/server";

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return jsonError("Unauthorized", 401);

    const { id } = await params;

    const item = await prisma.savedItem.findUnique({ where: { id } });
    if (!item || item.userId !== session.user.id) return jsonError("Not found", 404);

    await prisma.savedItem.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (e) {
    console.error(e);
    return jsonError("Failed to remove item", 500);
  }
}
