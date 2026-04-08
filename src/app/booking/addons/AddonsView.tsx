"use client";

import { BookingProgress } from "@/components/booking/BookingProgress";
import { Button } from "@/components/ui/Button";
import { formatInr } from "@/lib/flights";
import { cn } from "@/lib/utils";
import { useBookingStore, type MealType, type InsuranceType } from "@/stores/bookingStore";
import {
  ArrowLeft,
  ArrowRight,
  Luggage,
  ShieldCheck,
  Soup,
  Zap,
} from "lucide-react";
import { useRouter } from "next/navigation";
import * as React from "react";

const BAGGAGE_OPTIONS: { kg: number; price: number }[] = [
  { kg: 0, price: 0 },
  { kg: 5, price: 800 },
  { kg: 10, price: 1400 },
  { kg: 15, price: 2000 },
];

const MEAL_OPTIONS: { key: MealType; label: string }[] = [
  { key: "VEG", label: "Vegetarian" },
  { key: "NONVEG", label: "Non-vegetarian" },
  { key: "JAIN", label: "Jain" },
  { key: "VEGAN", label: "Vegan" },
];
const MEAL_PRICE = 350;

const INSURANCE_OPTIONS: {
  key: InsuranceType;
  label: string;
  price: number;
  covers: string[];
}[] = [
  { key: "NONE", label: "No insurance", price: 0, covers: [] },
  {
    key: "BASIC",
    label: "Basic",
    price: 199,
    covers: ["Trip cancellation up to ₹10,000", "Medical emergency ₹1L", "Baggage loss ₹5,000"],
  },
  {
    key: "COMPREHENSIVE",
    label: "Comprehensive",
    price: 499,
    covers: [
      "Trip cancellation up to ₹50,000",
      "Medical emergency ₹5L",
      "Baggage loss ₹25,000",
      "Flight delay compensation",
      "Missed connection",
    ],
  },
];

const PRIORITY_PRICE = 299;

function SectionHeader({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <div className="flex items-center gap-2 mb-3">
      <span className="text-[#C4622D]">{icon}</span>
      <h2 className="text-base font-bold text-[#1C1917]">{title}</h2>
    </div>
  );
}

export function AddonsView() {
  const router = useRouter();
  const store = useBookingStore();

  const [baggage, setBaggage] = React.useState(store.extraBaggage);
  const [meal, setMeal] = React.useState<MealType | null>(store.meal);
  const [insurance, setInsurance] = React.useState<InsuranceType>(store.insurance);
  const [priority, setPriority] = React.useState(store.priorityBoarding);

  if (!store.selectedFlight || !store.fareType) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <p className="text-lg font-semibold text-[#1C1917]">Session expired</p>
        <button onClick={() => router.push("/flights")} className="mt-4 rounded-lg bg-[#C4622D] px-5 py-2.5 text-sm font-semibold text-white">
          Restart
        </button>
      </div>
    );
  }

  const baggageOpt = BAGGAGE_OPTIONS.find((o) => o.kg === baggage) ?? BAGGAGE_OPTIONS[0];
  const insOpt = INSURANCE_OPTIONS.find((o) => o.key === insurance) ?? INSURANCE_OPTIONS[0];
  const mealPrice = meal ? MEAL_PRICE : 0;
  const priorityPrice = priority ? PRIORITY_PRICE : 0;
  const runningTotal =
    baggageOpt.price + mealPrice + insOpt.price + priorityPrice;

  function handleContinue() {
    store.setAddons({
      extraBaggage: baggage,
      baggagePrice: baggageOpt.price,
      meal,
      mealPrice,
      insurance,
      insurancePrice: insOpt.price,
      priorityBoarding: priority,
      priorityPrice,
    });
    router.push("/booking/review");
  }

  return (
    <div className="min-h-[60vh] bg-[#FAF8F5] py-8">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <BookingProgress current="addons" />

        <button
          onClick={() => router.back()}
          className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-[#78716C] hover:text-[#1C1917]"
        >
          <ArrowLeft className="size-4" />
          Back
        </button>

        <div className="flex flex-col lg:flex-row gap-6">
          <div className="flex-1 space-y-6">
            <h1 className="text-xl font-bold text-[#1C1917]">Add-ons</h1>

            {/* Extra baggage */}
            <div className="rounded-2xl border border-[#EDE9E3] bg-white p-5">
              <SectionHeader icon={<Luggage className="size-5" />} title="Extra baggage" />
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {BAGGAGE_OPTIONS.map((opt) => (
                  <button
                    key={opt.kg}
                    onClick={() => setBaggage(opt.kg)}
                    className={cn(
                      "rounded-xl border-2 p-3 text-center transition-all",
                      baggage === opt.kg
                        ? "border-[#C4622D] bg-[#FEF3EE]"
                        : "border-[#EDE9E3] hover:border-[#C4622D]/40",
                    )}
                  >
                    <p className="text-sm font-bold text-[#1C1917]">
                      {opt.kg === 0 ? "None" : `+${opt.kg} kg`}
                    </p>
                    <p className="text-xs text-[#78716C] mt-0.5">
                      {opt.price === 0 ? "Included" : formatInr(opt.price)}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            {/* Meal preference */}
            <div className="rounded-2xl border border-[#EDE9E3] bg-white p-5">
              <SectionHeader icon={<Soup className="size-5" />} title="Meal preference" />
              <p className="text-xs text-[#78716C] mb-3">Each meal is {formatInr(MEAL_PRICE)} per passenger</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <button
                  onClick={() => setMeal(null)}
                  className={cn(
                    "rounded-xl border-2 p-3 text-center transition-all",
                    meal === null
                      ? "border-[#C4622D] bg-[#FEF3EE]"
                      : "border-[#EDE9E3] hover:border-[#C4622D]/40",
                  )}
                >
                  <p className="text-sm font-bold text-[#1C1917]">None</p>
                  <p className="text-xs text-[#78716C] mt-0.5">No meal</p>
                </button>
                {MEAL_OPTIONS.map((opt) => (
                  <button
                    key={opt.key}
                    onClick={() => setMeal(opt.key)}
                    className={cn(
                      "rounded-xl border-2 p-3 text-center transition-all",
                      meal === opt.key
                        ? "border-[#C4622D] bg-[#FEF3EE]"
                        : "border-[#EDE9E3] hover:border-[#C4622D]/40",
                    )}
                  >
                    <p className="text-sm font-bold text-[#1C1917]">{opt.label}</p>
                    <p className="text-xs text-[#78716C] mt-0.5">{formatInr(MEAL_PRICE)}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Travel insurance */}
            <div className="rounded-2xl border border-[#EDE9E3] bg-white p-5">
              <SectionHeader icon={<ShieldCheck className="size-5" />} title="Travel insurance" />
              <div className="space-y-2">
                {INSURANCE_OPTIONS.map((opt) => (
                  <button
                    key={opt.key}
                    onClick={() => setInsurance(opt.key)}
                    className={cn(
                      "w-full rounded-xl border-2 p-4 text-left transition-all",
                      insurance === opt.key
                        ? "border-[#C4622D] bg-[#FEF3EE]"
                        : "border-[#EDE9E3] hover:border-[#C4622D]/40",
                    )}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-sm font-bold text-[#1C1917]">{opt.label}</p>
                      <p className="text-sm font-bold text-[#C4622D]">
                        {opt.price === 0 ? "Free" : formatInr(opt.price)}
                      </p>
                    </div>
                    {opt.covers.length > 0 && (
                      <ul className="mt-1 space-y-0.5">
                        {opt.covers.map((c) => (
                          <li key={c} className="text-xs text-[#78716C]">· {c}</li>
                        ))}
                      </ul>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Priority boarding */}
            <div className="rounded-2xl border border-[#EDE9E3] bg-white p-5">
              <SectionHeader icon={<Zap className="size-5" />} title="Priority boarding" />
              <div className="grid grid-cols-2 gap-2">
                {[
                  { val: false, label: "Standard", sub: "Board with your zone" },
                  { val: true, label: "Priority", sub: `+${formatInr(PRIORITY_PRICE)}` },
                ].map(({ val, label, sub }) => (
                  <button
                    key={String(val)}
                    onClick={() => setPriority(val)}
                    className={cn(
                      "rounded-xl border-2 p-3 text-center transition-all",
                      priority === val
                        ? "border-[#C4622D] bg-[#FEF3EE]"
                        : "border-[#EDE9E3] hover:border-[#C4622D]/40",
                    )}
                  >
                    <p className="text-sm font-bold text-[#1C1917]">{label}</p>
                    <p className="text-xs text-[#78716C] mt-0.5">{sub}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Running total sidebar */}
          <div className="lg:w-72 shrink-0">
            <div className="rounded-2xl border border-[#EDE9E3] bg-white p-5 sticky top-24">
              <h2 className="mb-3 text-sm font-semibold text-[#1C1917]">Add-ons total</h2>
              <dl className="space-y-2 text-sm">
                {baggageOpt.price > 0 && (
                  <div className="flex justify-between">
                    <dt className="text-[#78716C]">Extra baggage ({baggage} kg)</dt>
                    <dd className="font-medium">{formatInr(baggageOpt.price)}</dd>
                  </div>
                )}
                {mealPrice > 0 && (
                  <div className="flex justify-between">
                    <dt className="text-[#78716C]">Meal</dt>
                    <dd className="font-medium">{formatInr(mealPrice)}</dd>
                  </div>
                )}
                {insOpt.price > 0 && (
                  <div className="flex justify-between">
                    <dt className="text-[#78716C]">Insurance ({insOpt.label})</dt>
                    <dd className="font-medium">{formatInr(insOpt.price)}</dd>
                  </div>
                )}
                {priorityPrice > 0 && (
                  <div className="flex justify-between">
                    <dt className="text-[#78716C]">Priority boarding</dt>
                    <dd className="font-medium">{formatInr(priorityPrice)}</dd>
                  </div>
                )}
                {runningTotal === 0 && (
                  <p className="text-xs text-[#78716C]">No add-ons selected</p>
                )}
              </dl>
              {runningTotal > 0 && (
                <div className="mt-3 border-t border-[#EDE9E3] pt-3 flex justify-between text-base font-bold">
                  <span className="text-[#1C1917]">Add-ons</span>
                  <span className="text-[#C4622D]">{formatInr(runningTotal)}</span>
                </div>
              )}

              <Button
                variant="primary"
                size="md"
                className="mt-4 w-full bg-[#C4622D] hover:bg-[#A8521F]"
                onClick={handleContinue}
              >
                Continue to review
                <ArrowRight className="size-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
