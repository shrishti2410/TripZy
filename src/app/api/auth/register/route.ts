import bcrypt from "bcrypt";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const registerSchema = z
  .object({
    name: z.string().trim().min(1, "Name is required").max(120),
    email: z.string().trim().email("Invalid email address"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    const first = parsed.error.flatten();
    const msg =
      first.fieldErrors.confirmPassword?.[0] ??
      first.fieldErrors.email?.[0] ??
      first.fieldErrors.password?.[0] ??
      first.fieldErrors.name?.[0] ??
      "Validation failed";
    return NextResponse.json({ message: msg, issues: first.fieldErrors }, { status: 400 });
  }

  const { name, email, password } = parsed.data;
  const emailNorm = email.toLowerCase();

  const hashed = await bcrypt.hash(password, 12);

  try {
    const user = await prisma.user.create({
      data: {
        name,
        email: emailNorm,
        password: hashed,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    return NextResponse.json({ user }, { status: 201 });
  } catch (e: unknown) {
    const code = typeof e === "object" && e !== null && "code" in e ? (e as { code: string }).code : "";
    if (code === "P2002") {
      return NextResponse.json({ message: "An account with this email already exists" }, { status: 409 });
    }
    console.error(e);
    return NextResponse.json({ message: "Could not create account" }, { status: 500 });
  }
}
