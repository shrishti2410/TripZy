import { create } from "zustand";
import type { FlightRow } from "@/lib/flights";

export type FareType = "VALUE" | "FLEXI" | "SUPERFLEXI";

export type PassengerDetails = {
  title: "Mr" | "Mrs" | "Ms" | "Dr";
  firstName: string;
  lastName: string;
  dob: string;
  nationality: string;
  passportNumber: string;
  passportExpiry: string;
  email: string;
  phone: string;
};

export type MealType = "VEG" | "NONVEG" | "JAIN" | "VEGAN";
export type InsuranceType = "NONE" | "BASIC" | "COMPREHENSIVE";
export type PaymentMethod = "CARD" | "UPI" | "NETBANKING";

const PROMO_CODES: Record<string, { type: "percent" | "fixed"; value: number }> = {
  TRIPZY10: { type: "percent", value: 10 },
  FIRST200: { type: "fixed", value: 200 },
};

type BookingStore = {
  // Step 1: Flight selection (set when user clicks View Fares)
  selectedFlight: FlightRow | null;
  setSelectedFlight: (flight: FlightRow | null) => void;

  // Step 1b: Fare tier
  fareType: FareType | null;
  farePrice: number; // per-pax base for selected fare tier
  setFare: (type: FareType, price: number) => void;

  // Step 2: Passengers
  passengerCount: number;
  passengers: PassengerDetails[];
  setPassengers: (passengers: PassengerDetails[], count: number) => void;

  // Step 3: Seat
  selectedSeat: string | null;
  seatPrice: number;
  setSeat: (seat: string | null, price: number) => void;

  // Step 4: Add-ons
  extraBaggage: number;       // kg
  baggagePrice: number;
  meal: MealType | null;
  mealPrice: number;
  insurance: InsuranceType;
  insurancePrice: number;
  priorityBoarding: boolean;
  priorityPrice: number;
  setAddons: (opts: {
    extraBaggage: number;
    baggagePrice: number;
    meal: MealType | null;
    mealPrice: number;
    insurance: InsuranceType;
    insurancePrice: number;
    priorityBoarding: boolean;
    priorityPrice: number;
  }) => void;

  // Step 5: Promo
  promoCode: string;
  promoDiscount: number;
  applyPromo: (code: string) => { valid: boolean; message: string };
  clearPromo: () => void;

  // Draft booking id (created before payment)
  draftId: string | null;
  setDraftId: (id: string | null) => void;

  // Derived totals
  baseFare: () => number;
  addonsTotal: () => number;
  taxes: () => number;
  grandTotal: () => number;

  reset: () => void;
};

const TAX_RATE = 0.18;

export const useBookingStore = create<BookingStore>((set, get) => ({
  selectedFlight: null,
  setSelectedFlight: (flight) => set({ selectedFlight: flight }),

  fareType: null,
  farePrice: 0,
  setFare: (type, price) => set({ fareType: type, farePrice: price }),

  passengerCount: 1,
  passengers: [],
  setPassengers: (passengers, count) => set({ passengers, passengerCount: count }),

  selectedSeat: null,
  seatPrice: 0,
  setSeat: (seat, price) => set({ selectedSeat: seat, seatPrice: price }),

  extraBaggage: 0,
  baggagePrice: 0,
  meal: null,
  mealPrice: 0,
  insurance: "NONE",
  insurancePrice: 0,
  priorityBoarding: false,
  priorityPrice: 0,
  setAddons: (opts) => set(opts),

  promoCode: "",
  promoDiscount: 0,
  applyPromo: (code) => {
    const rule = PROMO_CODES[code.toUpperCase()];
    if (!rule) {
      set({ promoCode: "", promoDiscount: 0 });
      return { valid: false, message: "Invalid promo code" };
    }
    const baseFare = get().baseFare();
    const discount =
      rule.type === "percent"
        ? Math.round(baseFare * (rule.value / 100))
        : rule.value;
    set({ promoCode: code.toUpperCase(), promoDiscount: discount });
    return { valid: true, message: `Discount of ${rule.type === "percent" ? `${rule.value}%` : `₹${rule.value}`} applied!` };
  },
  clearPromo: () => set({ promoCode: "", promoDiscount: 0 }),

  draftId: null,
  setDraftId: (id) => set({ draftId: id }),

  baseFare: () => {
    const { farePrice, passengerCount } = get();
    return farePrice * passengerCount;
  },
  addonsTotal: () => {
    const { seatPrice, baggagePrice, mealPrice, insurancePrice, priorityPrice } = get();
    return seatPrice + baggagePrice + mealPrice + insurancePrice + priorityPrice;
  },
  taxes: () => {
    const base = get().baseFare();
    return Math.round(base * TAX_RATE * 100) / 100;
  },
  grandTotal: () => {
    const { promoDiscount } = get();
    const subtotal = get().baseFare() + get().taxes() + get().addonsTotal();
    return Math.max(0, Math.round((subtotal - promoDiscount) * 100) / 100);
  },

  reset: () =>
    set({
      selectedFlight: null,
      fareType: null,
      farePrice: 0,
      passengerCount: 1,
      passengers: [],
      selectedSeat: null,
      seatPrice: 0,
      extraBaggage: 0,
      baggagePrice: 0,
      meal: null,
      mealPrice: 0,
      insurance: "NONE",
      insurancePrice: 0,
      priorityBoarding: false,
      priorityPrice: 0,
      promoCode: "",
      promoDiscount: 0,
      draftId: null,
    }),
}));
