import { cn } from "@/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";

const badgeVariants = cva(
  "inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide transition-colors",
  {
    variants: {
      variant: {
        default:  "border-stone-200 bg-stone-100 text-[#78716C]",
        success:  "border-[#A7F3D0] bg-[#D1FAE5] text-[#065F46]",
        warning:  "border-[#FDE68A] bg-[#FEF3C7] text-[#92400E]",
        danger:   "border-[#FECACA] bg-[#FEE2E2] text-[#991B1B]",
        info:     "border-brand-200 bg-brand-50 text-brand-700",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
