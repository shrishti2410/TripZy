"use client";

import { BookingProgress } from "@/components/booking/BookingProgress";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { cn } from "@/lib/utils";
import { useBookingStore, type PassengerDetails } from "@/stores/bookingStore";
import { ArrowLeft, ArrowRight, Plus, User, X } from "lucide-react";
import { useRouter } from "next/navigation";
import * as React from "react";

const TITLES = ["Mr", "Mrs", "Ms", "Dr"] as const;
const NATIONALITIES = [
  "India", "United States", "United Kingdom", "UAE", "Singapore",
  "Canada", "Australia", "Germany", "France", "Japan", "Other",
];

function emptyPassenger(): PassengerDetails {
  return {
    title: "Mr",
    firstName: "",
    lastName: "",
    dob: "",
    nationality: "India",
    passportNumber: "",
    passportExpiry: "",
    email: "",
    phone: "",
  };
}

type FieldError = Partial<Record<keyof PassengerDetails, string>>;

function validatePassenger(p: PassengerDetails, idx: number): FieldError {
  const e: FieldError = {};
  if (!p.firstName.trim()) e.firstName = "Required";
  if (!p.lastName.trim()) e.lastName = "Required";
  if (!p.dob) e.dob = "Required";
  if (!p.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email))
    e.email = idx === 0 ? "Valid email required" : "Valid email required";
  if (!p.phone.trim() || p.phone.replace(/\D/g, "").length < 10)
    e.phone = "10-digit phone required";
  return e;
}

function Select({
  label,
  value,
  onChange,
  options,
  error,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: readonly string[] | string[];
  error?: string;
}) {
  const id = React.useId();
  return (
    <div className="w-full">
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-[#1C1917]">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          "h-11 w-full rounded-lg border border-[#D6D0C8] bg-white px-3 text-sm text-[#1C1917] shadow-sm focus:border-[#C4622D] focus:outline-none focus:ring-2 focus:ring-[#C4622D]/20",
          error && "border-red-400",
        )}
      >
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
      {error && <p className="mt-1.5 text-sm text-red-600">{error}</p>}
    </div>
  );
}

function PassengerForm({
  idx,
  passenger,
  onChange,
  onRemove,
  errors,
  canRemove,
}: {
  idx: number;
  passenger: PassengerDetails;
  onChange: (p: PassengerDetails) => void;
  onRemove: () => void;
  errors: FieldError;
  canRemove: boolean;
}) {
  function set<K extends keyof PassengerDetails>(key: K, value: PassengerDetails[K]) {
    onChange({ ...passenger, [key]: value });
  }

  return (
    <Card>
      <CardContent className="py-5">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#C4622D] text-xs font-bold text-white">
              {idx + 1}
            </div>
            <h3 className="font-semibold text-[#1C1917]">
              {idx === 0 ? "Primary passenger" : `Passenger ${idx + 1}`}
            </h3>
          </div>
          {canRemove && (
            <button
              onClick={onRemove}
              className="rounded-lg p-1 text-[#78716C] hover:bg-red-50 hover:text-red-600"
            >
              <X className="size-4" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select
            label="Title"
            value={passenger.title}
            onChange={(v) => set("title", v as PassengerDetails["title"])}
            options={TITLES}
          />
          <div /> {/* spacer */}

          <Input
            label="First Name"
            value={passenger.firstName}
            onChange={(e) => set("firstName", e.target.value)}
            placeholder="Alice"
            error={errors.firstName}
          />
          <Input
            label="Last Name"
            value={passenger.lastName}
            onChange={(e) => set("lastName", e.target.value)}
            placeholder="Sharma"
            error={errors.lastName}
          />

          <Input
            label="Date of Birth"
            type="date"
            value={passenger.dob}
            onChange={(e) => set("dob", e.target.value)}
            max={new Date().toISOString().slice(0, 10)}
            error={errors.dob}
          />
          <Select
            label="Nationality"
            value={passenger.nationality}
            onChange={(v) => set("nationality", v)}
            options={NATIONALITIES}
          />

          {idx === 0 && (
            <>
              <Input
                label="Email address"
                type="email"
                value={passenger.email}
                onChange={(e) => set("email", e.target.value)}
                placeholder="alice@example.com"
                error={errors.email}
              />
              <Input
                label="Phone number"
                type="tel"
                value={passenger.phone}
                onChange={(e) => set("phone", e.target.value.replace(/\D/g, "").slice(0, 12))}
                placeholder="9876543210"
                error={errors.phone}
              />
            </>
          )}

          <Input
            label="Passport Number (optional)"
            value={passenger.passportNumber}
            onChange={(e) => set("passportNumber", e.target.value.toUpperCase())}
            placeholder="A1234567"
          />
          <Input
            label="Passport Expiry (optional)"
            type="date"
            value={passenger.passportExpiry}
            onChange={(e) => set("passportExpiry", e.target.value)}
            min={new Date().toISOString().slice(0, 10)}
          />
        </div>
      </CardContent>
    </Card>
  );
}

export function PassengersView() {
  const router = useRouter();
  const { selectedFlight, fareType, setPassengers: storeSetPassengers } = useBookingStore();

  const [forms, setForms] = React.useState<PassengerDetails[]>([emptyPassenger()]);
  const [allErrors, setAllErrors] = React.useState<FieldError[]>([{}]);

  if (!selectedFlight || !fareType) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <User className="mx-auto mb-3 size-12 text-stone-200" />
        <p className="text-lg font-semibold text-[#1C1917]">Session expired</p>
        <p className="mt-2 text-sm text-[#78716C]">Please start your booking again.</p>
        <button
          onClick={() => router.push("/flights")}
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#C4622D] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#A8521F]"
        >
          Search flights
        </button>
      </div>
    );
  }

  function updateForm(idx: number, p: PassengerDetails) {
    setForms((prev) => prev.map((f, i) => (i === idx ? p : f)));
  }

  function addPassenger() {
    if (forms.length >= 9) return;
    setForms((prev) => [...prev, emptyPassenger()]);
    setAllErrors((prev) => [...prev, {}]);
  }

  function removePassenger(idx: number) {
    setForms((prev) => prev.filter((_, i) => i !== idx));
    setAllErrors((prev) => prev.filter((_, i) => i !== idx));
  }

  function handleContinue() {
    const errors = forms.map(validatePassenger);
    setAllErrors(errors);
    const hasErrors = errors.some((e) => Object.keys(e).length > 0);
    if (hasErrors) return;

    storeSetPassengers(forms, forms.length);
    router.push("/booking/seats");
  }

  return (
    <div className="min-h-[60vh] bg-[#FAF8F5] py-8">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <BookingProgress current="passengers" />

        <button
          onClick={() => router.back()}
          className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-[#78716C] hover:text-[#1C1917]"
        >
          <ArrowLeft className="size-4" />
          Back
        </button>

        <h1 className="mb-5 text-xl font-bold text-[#1C1917]">Passenger details</h1>

        <div className="space-y-4">
          {forms.map((form, idx) => (
            <PassengerForm
              key={idx}
              idx={idx}
              passenger={form}
              onChange={(p) => updateForm(idx, p)}
              onRemove={() => removePassenger(idx)}
              errors={allErrors[idx] ?? {}}
              canRemove={idx > 0}
            />
          ))}
        </div>

        {forms.length < 9 && (
          <button
            onClick={addPassenger}
            className="mt-4 inline-flex items-center gap-2 rounded-lg border border-dashed border-[#D6D0C8] px-4 py-2.5 text-sm font-medium text-[#78716C] hover:border-[#C4622D] hover:text-[#C4622D]"
          >
            <Plus className="size-4" />
            Add another passenger
          </button>
        )}

        <div className="mt-6 flex justify-end">
          <Button
            variant="primary"
            size="lg"
            onClick={handleContinue}
            className="bg-[#C4622D] hover:bg-[#A8521F]"
          >
            Continue to seat selection
            <ArrowRight className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
