"use client";

import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

type LoadingSpinnerProps = {
  className?: string;
  label?: string;
  size?: "sm" | "md" | "lg";
};

const sizeMap = {
  sm: "size-6",
  md: "size-10",
  lg: "size-14",
};

export function LoadingSpinner({ className, label = "Loading", size = "md" }: LoadingSpinnerProps) {
  return (
    <div
      className={cn("flex min-h-[120px] w-full flex-col items-center justify-center gap-3", className)}
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <Loader2 className={cn("animate-spin text-brand-600 dark:text-brand-400", sizeMap[size])} aria-hidden />
      <span className="sr-only">{label}</span>
    </div>
  );
}
