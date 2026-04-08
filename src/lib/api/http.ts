import { NextResponse } from "next/server";
import type { ZodError } from "zod";

export function jsonError(message: string, status: number, details?: unknown) {
  const body: { error: string; details?: unknown } = { error: message };
  if (details !== undefined) body.details = details;
  return NextResponse.json(body, { status });
}

export function zodErrorResponse(error: ZodError) {
  const flat = error.flatten();
  return jsonError("Validation failed", 400, {
    fieldErrors: flat.fieldErrors,
    formErrors: flat.formErrors,
  });
}
