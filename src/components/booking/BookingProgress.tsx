"use client";

import { cn } from "@/lib/utils";
import { CheckCircle2 } from "lucide-react";

export type BookingStep = "fares" | "passengers" | "seats" | "addons" | "review";

const STEPS: { key: BookingStep; label: string }[] = [
  { key: "fares", label: "Fare" },
  { key: "passengers", label: "Passengers" },
  { key: "seats", label: "Seats" },
  { key: "addons", label: "Add-ons" },
  { key: "review", label: "Review" },
];

const ORDER: BookingStep[] = ["fares", "passengers", "seats", "addons", "review"];

function stepIndex(step: BookingStep) {
  return ORDER.indexOf(step);
}

type Props = { current: BookingStep };

export function BookingProgress({ current }: Props) {
  const currentIdx = stepIndex(current);

  return (
    <nav aria-label="Booking steps" className="mb-6">
      <ol className="flex items-center gap-0">
        {STEPS.map((step, idx) => {
          const done = idx < currentIdx;
          const active = idx === currentIdx;

          return (
            <li key={step.key} className="flex items-center flex-1 min-w-0">
              {/* Step circle + label */}
              <div className="flex flex-col items-center gap-1 flex-1 min-w-0">
                <div
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-bold transition-colors shrink-0",
                    done
                      ? "border-[#C4622D] bg-[#C4622D] text-white"
                      : active
                      ? "border-[#C4622D] bg-white text-[#C4622D]"
                      : "border-[#D6D0C8] bg-white text-[#78716C]",
                  )}
                  aria-current={active ? "step" : undefined}
                >
                  {done ? <CheckCircle2 className="size-4" /> : <span>{idx + 1}</span>}
                </div>
                <span
                  className={cn(
                    "text-[10px] font-medium text-center leading-tight truncate w-full px-0.5",
                    active ? "text-[#C4622D]" : done ? "text-[#C4622D]" : "text-[#78716C]",
                  )}
                >
                  {step.label}
                </span>
              </div>

              {/* Connector line — between steps */}
              {idx < STEPS.length - 1 && (
                <div
                  className={cn(
                    "h-0.5 flex-1 mx-1 mt-[-18px] transition-colors shrink-0",
                    done ? "bg-[#C4622D]" : "bg-[#EDE9E3]",
                  )}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
