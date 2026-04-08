import { jsonError } from "@/lib/api/http";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcrypt";
import { getServerSession } from "next-auth/next";
import { NextResponse } from "next/server";
import { z } from "zod";

const updateSchema = z
  .object({
    name: z.string().trim().min(1).max(120).optional(),
    email: z.string().trim().email().optional(),
    currentPassword: z.string().optional(),
    newPassword: z.string().min(8).optional(),
  })
  .refine(
    (d) => !(d.newPassword && !d.currentPassword),
    { message: "Current password is required to set a new password", path: ["currentPassword"] },
  );

export async function PATCH(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return jsonError("Unauthorized", 401);

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return jsonError("Invalid JSON body", 400);
    }

    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(parsed.error.errors[0]?.message ?? "Validation failed", 400);
    }

    const { name, email, currentPassword, newPassword } = parsed.data;

    const user = await prisma.user.findUnique({ where: { id: session.user.id } });
    if (!user) return jsonError("User not found", 404);

    // Verify current password before allowing password change
    if (newPassword) {
      if (!currentPassword) return jsonError("Current password is required", 400);
      const valid = await bcrypt.compare(currentPassword, user.password);
      if (!valid) return jsonError("Current password is incorrect", 400);
    }

    // Check email uniqueness if changing
    if (email && email !== user.email) {
      const existing = await prisma.user.findUnique({ where: { email } });
      if (existing) return jsonError("Email is already in use", 409);
    }

    const updateData: Record<string, unknown> = {};
    if (name !== undefined) updateData.name = name;
    if (email !== undefined) updateData.email = email;
    if (newPassword) updateData.password = await bcrypt.hash(newPassword, 10);

    const updated = await prisma.user.update({
      where: { id: session.user.id },
      data: updateData,
      select: { id: true, name: true, email: true },
    });

    return NextResponse.json({ user: updated });
  } catch (e) {
    console.error(e);
    return jsonError("Failed to update account", 500);
  }
}
