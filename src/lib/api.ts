import axios from "axios";
import {
  mockFlights,
  mockHotels,
  searchFlights as filterFlights,
  searchHotels as filterHotels,
  type MockFlight,
  type MockHotel,
} from "./mockData";

export const api = axios.create({
  baseURL: typeof window === "undefined" ? process.env.NEXT_PUBLIC_APP_URL ?? "" : "",
  headers: { "Content-Type": "application/json" },
});

export function isMockDataEnabled() {
  return process.env.USE_MOCK_DATA === "true";
}

function notImplemented(): never {
  throw new Error(
    "This service is not wired yet. Enable Phase 1 mocks with USE_MOCK_DATA=true in .env.local.",
  );
}

export type ServiceBooking = {
  id: string;
  type: "FLIGHT" | "HOTEL";
  userId: string;
  flightId?: string;
  hotelId?: string;
  passengers: number;
  rooms?: number;
  checkIn?: Date;
  checkOut?: Date;
  totalPrice: number;
  status: "CONFIRMED" | "CANCELLED";
  createdAt: Date;
};

export type HotelSearchResult = {
  hotel: MockHotel;
  nights: number;
  estimatedTotal: number;
};

let flightState: MockFlight[] | null = null;
let hotelState: MockHotel[] | null = null;
const mockBookings: ServiceBooking[] = [];

function cloneFlights(): MockFlight[] {
  return mockFlights.map((f) => ({
    ...f,
    departureTime: new Date(f.departureTime),
    arrivalTime: new Date(f.arrivalTime),
  }));
}

function cloneHotels(): MockHotel[] {
  return mockHotels.map((h) => ({
    ...h,
    amenities: [...h.amenities],
    images: [...h.images],
  }));
}

function getFlightState(): MockFlight[] {
  if (!flightState) flightState = cloneFlights();
  return flightState;
}

function getHotelState(): MockHotel[] {
  if (!hotelState) hotelState = cloneHotels();
  return hotelState;
}

function stayNights(checkIn: Date, checkOut: Date) {
  const ms = checkOut.getTime() - checkIn.getTime();
  return Math.max(1, Math.ceil(ms / (1000 * 60 * 60 * 24)));
}

export const flightService = {
  async search(params: { origin: string; destination: string; date: string; passengers: number }) {
    if (!isMockDataEnabled()) notImplemented();
    return filterFlights(
      params.origin,
      params.destination,
      params.date,
      params.passengers,
      getFlightState(),
    );
  },

  async getById(id: string): Promise<MockFlight | null> {
    if (!isMockDataEnabled()) notImplemented();
    return getFlightState().find((f) => f.id === id) ?? null;
  },

  async book(payload: {
    flightId: string;
    passengers: number;
    userId?: string;
  }): Promise<ServiceBooking> {
    if (!isMockDataEnabled()) notImplemented();
    const flights = getFlightState();
    const flight = flights.find((f) => f.id === payload.flightId);
    if (!flight) {
      throw new Error("Flight not found");
    }
    if (flight.availableSeats < payload.passengers) {
      throw new Error("Not enough seats available");
    }
    flight.availableSeats -= payload.passengers;
    const totalPrice = Math.round(flight.price * payload.passengers * 100) / 100;
    const booking: ServiceBooking = {
      id: crypto.randomUUID(),
      type: "FLIGHT",
      userId: payload.userId ?? "guest",
      flightId: flight.id,
      passengers: payload.passengers,
      totalPrice,
      status: "CONFIRMED",
      createdAt: new Date(),
    };
    mockBookings.push(booking);
    return booking;
  },
};

export const hotelService = {
  async search(params: {
    city: string;
    checkIn: string | Date;
    checkOut: string | Date;
    rooms: number;
  }): Promise<HotelSearchResult[]> {
    if (!isMockDataEnabled()) notImplemented();
    return filterHotels(
      params.city,
      params.checkIn,
      params.checkOut,
      params.rooms,
      getHotelState(),
    );
  },

  async getById(id: string): Promise<MockHotel | null> {
    if (!isMockDataEnabled()) notImplemented();
    return getHotelState().find((h) => h.id === id) ?? null;
  },

  async book(payload: {
    hotelId: string;
    rooms: number;
    checkIn: string | Date;
    checkOut: string | Date;
    userId?: string;
  }): Promise<ServiceBooking> {
    if (!isMockDataEnabled()) notImplemented();
    const hotels = getHotelState();
    const hotel = hotels.find((h) => h.id === payload.hotelId);
    if (!hotel) {
      throw new Error("Hotel not found");
    }
    if (hotel.availableRooms < payload.rooms) {
      throw new Error("Not enough rooms available");
    }
    const checkIn = payload.checkIn instanceof Date ? payload.checkIn : new Date(payload.checkIn);
    const checkOut =
      payload.checkOut instanceof Date ? payload.checkOut : new Date(payload.checkOut);
    if (Number.isNaN(checkIn.getTime()) || Number.isNaN(checkOut.getTime())) {
      throw new Error("Invalid check-in or check-out date");
    }
    if (checkOut <= checkIn) {
      throw new Error("checkOut must be after checkIn");
    }
    const nights = stayNights(checkIn, checkOut);
    const totalPrice = Math.round(hotel.pricePerNight * nights * payload.rooms * 100) / 100;
    hotel.availableRooms -= payload.rooms;
    const booking: ServiceBooking = {
      id: crypto.randomUUID(),
      type: "HOTEL",
      userId: payload.userId ?? "guest",
      hotelId: hotel.id,
      passengers: 1,
      rooms: payload.rooms,
      checkIn,
      checkOut,
      totalPrice,
      status: "CONFIRMED",
      createdAt: new Date(),
    };
    mockBookings.push(booking);
    return booking;
  },
};

export const bookingService = {
  async create(
    payload:
      | { type: "FLIGHT"; flightId: string; passengers: number; userId: string }
      | {
          type: "HOTEL";
          hotelId: string;
          rooms: number;
          checkIn: string | Date;
          checkOut: string | Date;
          userId: string;
        },
  ): Promise<ServiceBooking> {
    if (!isMockDataEnabled()) notImplemented();
    if (payload.type === "FLIGHT") {
      return flightService.book({
        flightId: payload.flightId,
        passengers: payload.passengers,
        userId: payload.userId,
      });
    }
    return hotelService.book({
      hotelId: payload.hotelId,
      rooms: payload.rooms,
      checkIn: payload.checkIn,
      checkOut: payload.checkOut,
      userId: payload.userId,
    });
  },

  async getAll(userId?: string): Promise<ServiceBooking[]> {
    if (!isMockDataEnabled()) notImplemented();
    if (!userId) return [...mockBookings];
    return mockBookings.filter((b) => b.userId === userId);
  },

  async getById(id: string): Promise<ServiceBooking | null> {
    if (!isMockDataEnabled()) notImplemented();
    return mockBookings.find((b) => b.id === id) ?? null;
  },

  async cancel(id: string): Promise<ServiceBooking> {
    if (!isMockDataEnabled()) notImplemented();
    const booking = mockBookings.find((b) => b.id === id);
    if (!booking) {
      throw new Error("Booking not found");
    }
    if (booking.status === "CANCELLED") {
      return booking;
    }
    booking.status = "CANCELLED";
    if (booking.type === "FLIGHT" && booking.flightId) {
      const flight = getFlightState().find((f) => f.id === booking.flightId);
      if (flight) {
        flight.availableSeats += booking.passengers;
      }
    }
    if (booking.type === "HOTEL" && booking.hotelId && booking.rooms) {
      const hotel = getHotelState().find((h) => h.id === booking.hotelId);
      if (hotel) {
        hotel.availableRooms += booking.rooms;
      }
    }
    return booking;
  },
};

export type SerializedFlight = ReturnType<typeof serializeFlight>;
export type SerializedHotel = ReturnType<typeof serializeHotel>;
export type SerializedBooking = ReturnType<typeof serializeBooking>;
export type SerializedHotelSearchRow = ReturnType<typeof serializeHotelSearchResult>;

export function serializeFlight(f: MockFlight) {
  return {
    id: f.id,
    airline: f.airline,
    flightNumber: f.flightNumber,
    origin: f.origin,
    destination: f.destination,
    departureTime: f.departureTime.toISOString(),
    arrivalTime: f.arrivalTime.toISOString(),
    price: f.price,
    totalSeats: f.totalSeats,
    availableSeats: f.availableSeats,
    class: f.class,
    stops: f.stops ?? 0,
    viaCity: f.viaCity ?? null,
    status: f.status,
  };
}

export function serializeHotel(h: MockHotel) {
  return {
    id: h.id,
    name: h.name,
    city: h.city,
    country: h.country,
    address: h.address,
    rating: h.rating,
    pricePerNight: h.pricePerNight,
    totalRooms: h.totalRooms,
    availableRooms: h.availableRooms,
    amenities: h.amenities,
    images: h.images,
  };
}

export function serializeHotelSearchResult(r: HotelSearchResult) {
  return {
    hotel: serializeHotel(r.hotel),
    nights: r.nights,
    estimatedTotal: r.estimatedTotal,
  };
}

export function serializeBooking(b: ServiceBooking) {
  return {
    id: b.id,
    type: b.type,
    userId: b.userId,
    flightId: b.flightId ?? null,
    hotelId: b.hotelId ?? null,
    passengers: b.passengers,
    rooms: b.rooms ?? null,
    checkIn: b.checkIn?.toISOString() ?? null,
    checkOut: b.checkOut?.toISOString() ?? null,
    totalPrice: b.totalPrice,
    status: b.status,
    createdAt: b.createdAt.toISOString(),
  };
}
