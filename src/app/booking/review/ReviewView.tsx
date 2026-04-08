"use client";

import { BookingProgress } from "@/components/booking/BookingProgress";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import {
  flightDurationLabel,
  formatFlightDate,
  formatFlightTime,
  formatInr,
} from "@/lib/flights";
import { cn } from "@/lib/utils";
import { useBookingStore } from "@/stores/bookingStore";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Lock,
  Tag,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import * as React from "react";

type PayTab = "CARD" | "UPI" | "NETBANKING";

const BANKS = ["State Bank of India", "HDFC Bank", "ICICI Bank", "Axis Bank", "Kotak Mahindra"];

function fmtCard(v: string) {
  return v.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim();
}
function fmtExpiry(v: string) {
  const d = v.replace(/\D/g, "").slice(0, 4);
  return d.length >= 3 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
}

export function ReviewView() {
  const router = useRouter();
  const { data: session, status: sessionStatus } = useSession();
  const store = useBookingStore();

  const [promoInput, setPromoInput] = React.useState(store.promoCode);
  const [promoMsg, setPromoMsg] = React.useState<{ valid: boolean; msg: string } | null>(null);

  const [payTab, setPayTab] = React.useState<PayTab>("CARD");
  const [cardNumber, setCardNumber] = React.useState("");
  const [cardName, setCardName] = React.useState("");
  const [expiry, setExpiry] = React.useState("");
  const [cvv, setCvv] = React.useState("");
  const [upiId, setUpiId] = React.useState("");
  const [bank, setBank] = React.useState(BANKS[0]);
  const [agreed, setAgreed] = React.useState(false);
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [paying, setPaying] = React.useState(false);
  const [payError, setPayError] = React.useState<string | null>(null);

  const { selectedFlight, fareType, farePrice, passengers, passengerCount,
          selectedSeat, seatPrice, extraBaggage, baggagePrice,
          meal, mealPrice, insurance, insurancePrice,
          priorityBoarding, priorityPrice, promoCode, promoDiscount,
          baseFare, taxes, addonsTotal, grandTotal } = store;

  if (!selectedFlight || !fareType) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <p className="text-lg font-semibold text-[#1C1917]">Session expired</p>
        <button onClick={() => router.push("/flights")} className="mt-4 rounded-lg bg-[#C4622D] px-5 py-2.5 text-sm font-semibold text-white">
          Restart
        </button>
      </div>
    );
  }

  const base = baseFare();
  const tax = taxes();
  const addons = addonsTotal();
  const total = grandTotal();
  const duration = flightDurationLabel(selectedFlight.departureTime, selectedFlight.arrivalTime);

  function applyPromo() {
    const result = store.applyPromo(promoInput);
    setPromoMsg({ valid: result.valid, msg: result.message });
  }

  function validate(): Record<string, string> {
    const e: Record<string, string> = {};
    if (!agreed) e.agreed = "Please accept the terms and conditions.";
    if (payTab === "CARD") {
      if (cardNumber.replace(/\s/g, "").length !== 16) e.cardNumber = "Enter a valid 16-digit card number.";
      if (!cardName.trim()) e.cardName = "Cardholder name is required.";
      const [mm, yy] = expiry.split("/");
      const month = parseInt(mm ?? "", 10);
      const year = parseInt(yy ?? "", 10) + 2000;
      const now = new Date();
      if (!mm || !yy || expiry.length !== 5 || month < 1 || month > 12) {
        e.expiry = "Enter a valid expiry (MM/YY).";
      } else if (year < now.getFullYear() || (year === now.getFullYear() && month < now.getMonth() + 1)) {
        e.expiry = "Card has expired.";
      }
      if (cvv.length < 3) e.cvv = "Enter a valid CVV.";
    }
    if (payTab === "UPI") {
      if (!upiId.trim() || !upiId.includes("@")) e.upiId = "Enter a valid UPI ID (e.g. name@upi).";
    }
    return e;
  }

  async function handlePay() {
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    if (sessionStatus !== "authenticated") {
      setPayError("Please sign in to complete your booking.");
      return;
    }

    setPaying(true);
    setPayError(null);

    try {
      // Step 1: Create booking
      const createRes = await fetch("/api/bookings", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "FLIGHT_EXTERNAL",
          externalFlightData: selectedFlight,
          fareType,
          passengers: passengerCount,
          passengerDetails: passengers.length > 0 ? passengers : [{
            title: "Mr", firstName: "Guest", lastName: "User",
            dob: "1990-01-01", nationality: "India",
            passportNumber: "", passportExpiry: "",
            email: session?.user?.email ?? "guest@tripzy.in",
            phone: "9999999999",
          }],
          seatNumber: selectedSeat ?? "",
          seatPrice,
          mealPreference: meal ?? "",
          mealPrice,
          extraBaggage,
          baggagePrice,
          insurance: insurance !== "NONE",
          insurancePrice,
          priorityBoard: priorityBoarding,
          priorityPrice,
          addonsTotal: addons,
          promoCode,
          promoDiscount,
          paymentMethod: payTab,
          baseFare: base,
          taxes: tax,
          totalPrice: total,
        }),
      });

      const createData = (await createRes.json().catch(() => ({}))) as {
        booking?: { id: string; pnr?: string };
        error?: string;
      };

      if (!createRes.ok) {
        throw new Error(createData.error ?? "Failed to create booking");
      }

      const bookingId = createData.booking?.id;
      if (!bookingId) throw new Error("No booking ID returned");

      // Step 2: Mark as paid
      const payRes = await fetch(`/api/bookings/${bookingId}/pay`, { method: "PATCH" });
      const payData = (await payRes.json().catch(() => ({}))) as { error?: string };
      if (!payRes.ok) throw new Error(payData.error ?? "Payment failed");

      // Step 3: Navigate to confirmation
      store.reset();
      router.push(`/booking/confirmation/${bookingId}`);
    } catch (e) {
      setPayError(e instanceof Error ? e.message : "Payment failed. Please try again.");
    } finally {
      setPaying(false);
    }
  }

  return (
    <div className="min-h-[60vh] bg-[#FAF8F5] py-8">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <BookingProgress current="review" />

        <button
          onClick={() => router.back()}
          className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-[#78716C] hover:text-[#1C1917]"
        >
          <ArrowLeft className="size-4" />
          Back
        </button>

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Left: summary */}
          <div className="flex-1 space-y-4">
            <h1 className="text-xl font-bold text-[#1C1917]">Review your booking</h1>

            {/* Flight details */}
            <Card>
              <CardContent className="py-5">
                <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-[#78716C]">Flight</p>
                <p className="font-semibold text-[#1C1917]">
                  {selectedFlight.airline.split(" (")[0]} · {selectedFlight.flightNumber}
                </p>
                <p className="text-sm text-[#78716C]">{formatFlightDate(selectedFlight.departureTime)}</p>
                <div className="mt-3 flex items-center gap-4">
                  <div>
                    <p className="text-xl font-bold text-[#1C1917] tabular-nums">
                      {formatFlightTime(selectedFlight.departureTime)}
                    </p>
                    <p className="text-xs font-mono font-semibold text-[#78716C]">{selectedFlight.origin}</p>
                  </div>
                  <div className="flex flex-col items-center">
                    <p className="text-xs text-[#78716C]">{duration}</p>
                    <ArrowRight className="size-4 text-[#78716C]" />
                  </div>
                  <div>
                    <p className="text-xl font-bold text-[#1C1917] tabular-nums">
                      {formatFlightTime(selectedFlight.arrivalTime)}
                    </p>
                    <p className="text-xs font-mono font-semibold text-[#78716C]">{selectedFlight.destination}</p>
                  </div>
                  <div className="ml-auto text-right">
                    <p className="text-xs text-[#78716C]">Class</p>
                    <p className="text-sm font-semibold text-[#1C1917]">{fareType}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Passengers */}
            {passengers.length > 0 && (
              <Card>
                <CardContent className="py-5">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#78716C]">Passengers</p>
                  <div className="space-y-1">
                    {passengers.map((p, i) => (
                      <p key={i} className="text-sm text-[#1C1917]">
                        {p.title} {p.firstName} {p.lastName}
                      </p>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Add-ons summary */}
            <Card>
              <CardContent className="py-5">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#78716C]">Selected add-ons</p>
                <div className="space-y-1 text-sm text-[#78716C]">
                  {selectedSeat ? (
                    <p>Seat {selectedSeat}{seatPrice > 0 ? ` (+${formatInr(seatPrice)})` : " (free)"}</p>
                  ) : (
                    <p className="text-[#78716C]/60">No seat selected</p>
                  )}
                  {extraBaggage > 0 && <p>Extra baggage: +{extraBaggage} kg</p>}
                  {meal && <p>Meal: {meal.charAt(0) + meal.slice(1).toLowerCase()}</p>}
                  {insurance !== "NONE" && <p>Insurance: {insurance.charAt(0) + insurance.slice(1).toLowerCase()}</p>}
                  {priorityBoarding && <p>Priority boarding</p>}
                  {!selectedSeat && !extraBaggage && !meal && insurance === "NONE" && !priorityBoarding && (
                    <p className="text-[#78716C]/60">No add-ons</p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Promo code */}
            <Card>
              <CardContent className="py-5">
                <div className="flex items-center gap-2 mb-3">
                  <Tag className="size-4 text-[#C4622D]" />
                  <p className="text-sm font-semibold text-[#1C1917]">Promo code</p>
                </div>
                <div className="flex gap-2">
                  <Input
                    placeholder="TRIPZY10 or FIRST200"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                    className="flex-1"
                  />
                  <button
                    onClick={applyPromo}
                    className="shrink-0 rounded-lg bg-[#C4622D] px-4 text-sm font-semibold text-white hover:bg-[#A8521F]"
                  >
                    Apply
                  </button>
                </div>
                {promoMsg && (
                  <p className={cn("mt-2 text-sm", promoMsg.valid ? "text-emerald-600" : "text-red-600")}>
                    {promoMsg.msg}
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Price breakdown */}
            <Card>
              <CardContent className="py-5">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-[#78716C]">Price breakdown</p>
                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-[#78716C]">Base fare ({formatInr(farePrice)} × {passengerCount})</dt>
                    <dd className="font-medium text-[#1C1917]">{formatInr(base)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[#78716C]">Taxes & fees (18% GST)</dt>
                    <dd className="font-medium text-[#1C1917]">{formatInr(tax)}</dd>
                  </div>
                  {selectedSeat && seatPrice > 0 && (
                    <div className="flex justify-between">
                      <dt className="text-[#78716C]">Seat ({selectedSeat})</dt>
                      <dd className="font-medium text-[#1C1917]">{formatInr(seatPrice)}</dd>
                    </div>
                  )}
                  {baggagePrice > 0 && (
                    <div className="flex justify-between">
                      <dt className="text-[#78716C]">Extra baggage ({extraBaggage} kg)</dt>
                      <dd className="font-medium text-[#1C1917]">{formatInr(baggagePrice)}</dd>
                    </div>
                  )}
                  {mealPrice > 0 && (
                    <div className="flex justify-between">
                      <dt className="text-[#78716C]">Meal</dt>
                      <dd className="font-medium text-[#1C1917]">{formatInr(mealPrice)}</dd>
                    </div>
                  )}
                  {insurancePrice > 0 && (
                    <div className="flex justify-between">
                      <dt className="text-[#78716C]">Insurance</dt>
                      <dd className="font-medium text-[#1C1917]">{formatInr(insurancePrice)}</dd>
                    </div>
                  )}
                  {priorityPrice > 0 && (
                    <div className="flex justify-between">
                      <dt className="text-[#78716C]">Priority boarding</dt>
                      <dd className="font-medium text-[#1C1917]">{formatInr(priorityPrice)}</dd>
                    </div>
                  )}
                  {promoDiscount > 0 && (
                    <div className="flex justify-between text-emerald-600">
                      <dt>Promo discount ({promoCode})</dt>
                      <dd className="font-medium">−{formatInr(promoDiscount)}</dd>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-[#EDE9E3] pt-3 text-base">
                    <dt className="font-bold text-[#1C1917]">Total</dt>
                    <dd className="font-bold text-[#C4622D]">{formatInr(total)}</dd>
                  </div>
                </dl>
              </CardContent>
            </Card>
          </div>

          {/* Right: payment */}
          <div className="lg:w-80 shrink-0">
            <div className="rounded-2xl border border-[#EDE9E3] bg-white p-5 sticky top-24 space-y-4">
              <div className="flex items-center gap-2">
                <CreditCard className="size-5 text-[#C4622D]" />
                <h2 className="font-semibold text-[#1C1917]">Payment</h2>
                <span className="ml-auto flex items-center gap-1 text-xs text-[#78716C]">
                  <Lock className="size-3" />
                  Secure
                </span>
              </div>

              {/* Payment tabs */}
              <div className="flex rounded-lg border border-[#EDE9E3] overflow-hidden text-sm font-medium">
                {(["CARD", "UPI", "NETBANKING"] as PayTab[]).map((t) => (
                  <button
                    key={t}
                    onClick={() => setPayTab(t)}
                    className={cn(
                      "flex-1 py-2 transition-colors",
                      payTab === t
                        ? "bg-[#C4622D] text-white"
                        : "text-[#78716C] hover:bg-stone-50",
                    )}
                  >
                    {t === "NETBANKING" ? "Net Banking" : t}
                  </button>
                ))}
              </div>

              {payTab === "CARD" && (
                <div className="space-y-3">
                  <Input
                    label="Card Number"
                    placeholder="1234 5678 9012 3456"
                    inputMode="numeric"
                    maxLength={19}
                    value={cardNumber}
                    onChange={(e) => setCardNumber(fmtCard(e.target.value))}
                    error={errors.cardNumber}
                  />
                  <Input
                    label="Name on card"
                    placeholder="Alice Sharma"
                    value={cardName}
                    onChange={(e) => setCardName(e.target.value)}
                    error={errors.cardName}
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <Input
                      label="Expiry (MM/YY)"
                      placeholder="MM/YY"
                      inputMode="numeric"
                      maxLength={5}
                      value={expiry}
                      onChange={(e) => setExpiry(fmtExpiry(e.target.value))}
                      error={errors.expiry}
                    />
                    <Input
                      label="CVV"
                      placeholder="123"
                      inputMode="numeric"
                      maxLength={4}
                      value={cvv}
                      onChange={(e) => setCvv(e.target.value.replace(/\D/g, "").slice(0, 4))}
                      error={errors.cvv}
                    />
                  </div>
                </div>
              )}

              {payTab === "UPI" && (
                <Input
                  label="UPI ID"
                  placeholder="name@upi"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  error={errors.upiId}
                />
              )}

              {payTab === "NETBANKING" && (
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-[#1C1917]">Select bank</label>
                  <select
                    value={bank}
                    onChange={(e) => setBank(e.target.value)}
                    className="h-11 w-full rounded-lg border border-[#D6D0C8] bg-white px-3 text-sm text-[#1C1917] focus:border-[#C4622D] focus:outline-none focus:ring-2 focus:ring-[#C4622D]/20"
                  >
                    {BANKS.map((b) => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                </div>
              )}

              {/* Terms */}
              <label className="flex items-start gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-[#D6D0C8] accent-[#C4622D]"
                />
                <span className="text-xs text-[#78716C]">
                  I agree to the{" "}
                  <a href="/terms" className="font-medium text-[#C4622D] hover:underline">
                    Terms & Conditions
                  </a>{" "}
                  and cancellation policy.
                </span>
              </label>
              {errors.agreed && (
                <p className="text-xs text-red-600">{errors.agreed}</p>
              )}

              {payError && (
                <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                  {payError}
                </p>
              )}

              {sessionStatus === "unauthenticated" && (
                <p className="text-sm text-[#78716C]">
                  <a href="/login" className="font-semibold text-[#C4622D] hover:underline">
                    Sign in
                  </a>{" "}
                  to complete your booking.
                </p>
              )}

              <Button
                variant="primary"
                size="lg"
                className="w-full"
                loading={paying}
                disabled={sessionStatus !== "authenticated" || paying}
                onClick={() => void handlePay()}
              >
                <Lock className="size-4" />
                Pay {formatInr(total)}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
