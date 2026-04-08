"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, User, Mail, Lock } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

const registerSchema = z
  .object({
    name: z.string().trim().min(1, "Name is required").max(120),
    email: z
      .string()
      .trim()
      .min(1, "Email is required")
      .email("Enter a valid email address (e.g. user@example.com)"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type RegisterValues = z.infer<typeof registerSchema>;

function FieldInput({
  id,
  icon,
  type = "text",
  placeholder,
  autoComplete,
  hasError,
  ...rest
}: {
  id: string;
  icon: React.ReactNode;
  type?: string;
  placeholder: string;
  autoComplete?: string;
  hasError: boolean;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="relative">
      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#78716C]">{icon}</span>
      <input
        id={id}
        type={type}
        autoComplete={autoComplete}
        placeholder={placeholder}
        className={`w-full h-11 rounded-lg border bg-white pl-9 pr-3 text-sm text-[#1C1917] placeholder:text-[#78716C] focus:outline-none focus:ring-2 ${
          hasError
            ? "border-red-400 focus:border-red-500 focus:ring-red-400/20"
            : "border-[#D6D0C8] focus:border-brand-600 focus:ring-brand-600/20"
        }`}
        {...rest}
      />
    </div>
  );
}

export default function RegisterPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  const form = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "", confirmPassword: "" },
  });

  async function onSubmit(values: RegisterValues) {
    setError(null);
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: values.name,
        email: values.email,
        password: values.password,
        confirmPassword: values.confirmPassword,
      }),
    });

    const data = (await res.json().catch(() => ({}))) as { message?: string };
    if (!res.ok) {
      setError(data.message ?? "Registration failed");
      return;
    }

    router.push("/login");
    router.refresh();
  }

  const E = form.formState.errors;

  return (
    <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-sm">
        <div className="bg-white rounded-2xl border border-[#EDE9E3] shadow-[0_1px_3px_rgba(0,0,0,0.06)] p-8">
          {/* Logo */}
          <div className="text-center mb-6">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-brand-600 mb-3">
              <span className="text-white text-xl font-bold">T</span>
            </div>
            <h1 className="text-2xl font-bold text-[#1C1917]">Create account</h1>
            <p className="mt-1 text-sm text-[#78716C]">
              Already have an account?{" "}
              <Link href="/login" className="font-semibold text-brand-600 hover:underline">
                Sign in
              </Link>
            </p>
          </div>

          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {/* Name */}
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-[#1C1917] mb-1.5">Full name</label>
              <FieldInput
                id="name"
                icon={<User className="size-4" />}
                placeholder="Alice Sharma"
                autoComplete="name"
                hasError={!!E.name}
                {...form.register("name")}
              />
              {E.name && <p className="mt-1.5 text-sm text-red-600">⚠ {E.name.message}</p>}
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-[#1C1917] mb-1.5">Email address</label>
              <FieldInput
                id="email"
                type="email"
                icon={<Mail className="size-4" />}
                placeholder="you@example.com"
                autoComplete="email"
                hasError={!!E.email}
                {...form.register("email")}
              />
              {E.email && <p className="mt-1.5 text-sm text-red-600">⚠ {E.email.message}</p>}
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-[#1C1917] mb-1.5">Password</label>
              <FieldInput
                id="password"
                type="password"
                icon={<Lock className="size-4" />}
                placeholder="Min. 8 characters"
                autoComplete="new-password"
                hasError={!!E.password}
                {...form.register("password")}
              />
              {E.password && <p className="mt-1.5 text-sm text-red-600">⚠ {E.password.message}</p>}
            </div>

            {/* Confirm password */}
            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-[#1C1917] mb-1.5">Confirm password</label>
              <FieldInput
                id="confirmPassword"
                type="password"
                icon={<Lock className="size-4" />}
                placeholder="Re-enter password"
                autoComplete="new-password"
                hasError={!!E.confirmPassword}
                {...form.register("confirmPassword")}
              />
              {E.confirmPassword && <p className="mt-1.5 text-sm text-red-600">⚠ {E.confirmPassword.message}</p>}
            </div>

            {/* Server error */}
            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={form.formState.isSubmitting}
              className="w-full h-11 rounded-lg bg-brand-600 text-sm font-semibold text-white transition hover:bg-brand-500 active:bg-brand-700 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {form.formState.isSubmitting && <Loader2 className="size-4 animate-spin" />}
              Create account
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
