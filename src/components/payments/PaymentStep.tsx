"use client";

import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { formatInr } from "@/lib/flights";
import { CreditCard, Lock } from "lucide-react";
import * as React from "react";

export type OrderSummary = {
  label: string;
  date: string;
  passengers?: number;
  nights?: number;
  baseFare: number;
  taxes: number;
  total: number;
};

type Props = {
  bookingId: string;
  summary: OrderSummary;
  onSuccess: () => void;
  onBack: () => void;
};

function fmtCard(value: string) {
  return value
    .replace(/\D/g, "")
    .slice(0, 16)
    .replace(/(.{4})/g, "$1 ")
    .trim();
}

function fmtExpiry(value: string) {
  const d = value.replace(/\D/g, "").slice(0, 4);
  return d.length >= 3 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
}

export function PaymentStep({ bookingId, summary, onSuccess, onBack }: Props) {
  const [cardNumber, setCardNumber] = React.useState("");
  const [cardName, setCardName] = React.useState("");
  const [expiry, setExpiry] = React.useState("");
  const [cvv, setCvv] = React.useState("");
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [paying, setPaying] = React.useState(false);
  const [payError, setPayError] = React.useState<string | null>(null);

  function validate(): Record<string, string> {
    const e: Record<string, string> = {};
    if (cardNumber.replace(/\s/g, "").length !== 16)
      e.cardNumber = "Enter a valid 16-digit card number.";
    if (!cardName.trim()) e.cardName = "Cardholder name is required.";
    const [mm, yy] = expiry.split("/");
    const month = parseInt(mm ?? "", 10);
    const year = parseInt(yy ?? "", 10) + 2000;
    const now = new Date();
    if (!mm || !yy || expiry.length !== 5 || month < 1 || month > 12) {
      e.expiry = "Enter a valid expiry date (MM/YY).";
    } else if (
      year < now.getFullYear() ||
      (year === now.getFullYear() && month < now.getMonth() + 1)
    ) {
      e.expiry = "This card has expired.";
    }
    if (cvv.length < 3) e.cvv = "Enter a valid CVV.";
    return e;
  }

  async function handlePay() {
    const e = validate();
    if (Object.keys(e).length) {
      setErrors(e);
      return;
    }
    setErrors({});
    setPayError(null);
    setPaying(true);
    try {
      const res = await fetch(`/api/bookings/${bookingId}/pay`, { method: "PATCH" });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Payment failed");
      onSuccess();
    } catch (err) {
      setPayError(err instanceof Error ? err.message : "Payment failed. Please try again.");
    } finally {
      setPaying(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Order summary */}
      <Card>
        <CardContent className="py-5">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#78716C]">
            Order Summary
          </h2>
          <p className="font-semibold text-[#1C1917]">{summary.label}</p>
          <p className="mt-0.5 text-sm text-[#78716C]">{summary.date}</p>
          {summary.passengers != null && (
            <p className="mt-0.5 text-sm text-[#78716C]">
              {summary.passengers} passenger{summary.passengers !== 1 ? "s" : ""}
            </p>
          )}
          {summary.nights != null && (
            <p className="mt-0.5 text-sm text-[#78716C]">
              {summary.nights} night{summary.nights !== 1 ? "s" : ""}
            </p>
          )}
          <dl className="mt-4 space-y-2 border-t border-[#EDE9E3] pt-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-[#78716C]">Base fare</dt>
              <dd className="font-medium text-[#1C1917]">{formatInr(summary.baseFare)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#78716C]">Taxes &amp; fees</dt>
              <dd className="font-medium text-[#1C1917]">{formatInr(summary.taxes)}</dd>
            </div>
            <div className="flex justify-between border-t border-[#EDE9E3] pt-3 text-base">
              <dt className="font-semibold text-[#1C1917]">Total due</dt>
              <dd className="font-bold text-brand-600">{formatInr(summary.total)}</dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      {/* Card form */}
      <Card>
        <CardContent className="space-y-4 py-5">
          <div className="flex items-center gap-2">
            <CreditCard className="size-5 text-brand-600" aria-hidden />
            <h2 className="font-semibold text-[#1C1917]">Payment Details</h2>
            <span className="ml-auto flex items-center gap-1 text-xs text-[#78716C]">
              <Lock className="size-3" aria-hidden />
              Secure checkout
            </span>
          </div>

          <Input
            label="Card Number"
            placeholder="1234 5678 9012 3456"
            inputMode="numeric"
            autoComplete="cc-number"
            maxLength={19}
            value={cardNumber}
            onChange={(e) => setCardNumber(fmtCard(e.target.value))}
            error={errors.cardNumber}
          />

          <Input
            label="Cardholder Name"
            placeholder="Alice Sharma"
            autoComplete="cc-name"
            value={cardName}
            onChange={(e) => setCardName(e.target.value)}
            error={errors.cardName}
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Expiry"
              placeholder="MM/YY"
              inputMode="numeric"
              autoComplete="cc-exp"
              maxLength={5}
              value={expiry}
              onChange={(e) => setExpiry(fmtExpiry(e.target.value))}
              error={errors.expiry}
            />
            <Input
              label="CVV"
              placeholder="123"
              inputMode="numeric"
              autoComplete="cc-csc"
              maxLength={4}
              value={cvv}
              onChange={(e) => setCvv(e.target.value.replace(/\D/g, "").slice(0, 4))}
              error={errors.cvv}
            />
          </div>

          {payError && (
            <p className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-800">
              {payError}
            </p>
          )}

          <div className="flex flex-col gap-3 pt-1 sm:flex-row">
            <Button
              variant="primary"
              size="lg"
              className="sm:flex-1"
              loading={paying}
              onClick={() => void handlePay()}
            >
              <Lock className="size-4" aria-hidden />
              Pay {formatInr(summary.total)}
            </Button>
            <Button variant="outline" size="lg" disabled={paying} onClick={onBack}>
              Back
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
