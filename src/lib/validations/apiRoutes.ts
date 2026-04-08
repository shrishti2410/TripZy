import { z } from "zod";

export const flightSearchQuerySchema = z.object({
  origin: z.string().trim().min(1, "origin is required"),
  destination: z.string().trim().min(1, "destination is required"),
  date: z.string().trim().min(1, "date is required"),
  passengers: z.coerce.number().int().positive("passengers must be a positive integer"),
  class: z.enum(["ECONOMY", "BUSINESS", "FIRST"]).optional(),
  tripType: z.enum(["oneway", "roundtrip_same", "roundtrip_separate"]).optional(),
  returnDate: z.string().trim().optional(),
});

export const hotelSearchQuerySchema = z.object({
  city: z.string().trim().min(1, "city is required"),
  checkIn: z.string().trim().min(1, "checkIn is required"),
  checkOut: z.string().trim().min(1, "checkOut is required"),
  rooms: z.coerce.number().int().positive("rooms must be a positive integer"),
  minPrice: z.coerce.number().positive().optional(),
  maxPrice: z.coerce.number().positive().optional(),
});

const passengerSchema = z.object({
  title: z.enum(["Mr", "Mrs", "Ms", "Dr"]),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  dob: z.string().min(1),
  nationality: z.string().min(1),
  passportNumber: z.string().optional().default(""),
  passportExpiry: z.string().optional().default(""),
  email: z.string().email(),
  phone: z.string().min(1),
});

export const createBookingBodySchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("FLIGHT"),
    flightId: z.string().min(1, "flightId is required"),
    passengers: z.coerce.number().int().positive(),
  }),
  z.object({
    type: z.literal("FLIGHT_EXTERNAL"),
    // Full flight data from Travlinq (not in DB)
    externalFlightData: z.record(z.unknown()),
    fareType: z.enum(["VALUE", "FLEXI", "SUPERFLEXI"]),
    passengers: z.coerce.number().int().positive(),
    passengerDetails: z.array(passengerSchema),
    seatNumber: z.string().optional().default(""),
    seatPrice: z.coerce.number().default(0),
    mealPreference: z.string().optional().default(""),
    mealPrice: z.coerce.number().default(0),
    extraBaggage: z.coerce.number().int().default(0),
    baggagePrice: z.coerce.number().default(0),
    insurance: z.boolean().default(false),
    insurancePrice: z.coerce.number().default(0),
    priorityBoard: z.boolean().default(false),
    priorityPrice: z.coerce.number().default(0),
    addonsTotal: z.coerce.number().default(0),
    promoCode: z.string().optional().default(""),
    promoDiscount: z.coerce.number().default(0),
    paymentMethod: z.string().min(1),
    baseFare: z.coerce.number().positive(),
    taxes: z.coerce.number().default(0),
    totalPrice: z.coerce.number().positive(),
  }),
  z.object({
    type: z.literal("HOTEL"),
    hotelId: z.string().min(1, "hotelId is required"),
    rooms: z.coerce.number().int().positive(),
    checkIn: z.string().min(1, "checkIn is required"),
    checkOut: z.string().min(1, "checkOut is required"),
  }),
]);

export const bookingIdParamSchema = z.object({
  id: z.string().min(1, "id is required"),
});
