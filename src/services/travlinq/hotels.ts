import { randomUUID } from "crypto";
import { getAuthHeaders } from "./auth";

const HOTEL_BASE_URL = "https://api.travlinq.provesio.com/api/v1/hotel";

// ─── City name → IATA city code mapping ──────────────────────────────────────

const CITY_CODES: Record<string, string> = {
  mumbai: "BOM",
  bombay: "BOM",
  delhi: "DEL",
  "new delhi": "DEL",
  goa: "GOI",
  bangalore: "BLR",
  bengaluru: "BLR",
  chennai: "MAA",
  madras: "MAA",
  hyderabad: "HYD",
  kolkata: "CCU",
  calcutta: "CCU",
  jaipur: "JAI",
  ahmedabad: "AMD",
  pune: "PNQ",
  kochi: "COK",
  cochin: "COK",
  lucknow: "LKO",
  amritsar: "ATQ",
  varanasi: "VNS",
  guwahati: "GAU",
  bhubaneswar: "BBI",
  patna: "PAT",
  nagpur: "NAG",
  ranchi: "IXR",
  chandigarh: "IXC",
  srinagar: "SXR",
  leh: "IXL",
  port_blair: "IXZ",
  "port blair": "IXZ",
  andaman: "IXZ",
};

function toCityCode(city: string): string {
  const lower = city.trim().toLowerCase();
  // If it's already a 3-letter code (all uppercase in input), use as-is
  if (/^[A-Z]{3}$/.test(city.trim())) return city.trim();
  return CITY_CODES[lower] ?? city.trim().toUpperCase().slice(0, 3);
}

// ─── Travlinq request shapes (HotelSearchCriteria schema) ────────────────────

interface RoomRq {
  adults: number;
  children: number;
}

interface HotelSearchCriteria {
  clientInfo?: { cliCompCode?: string };
  cityCode: string;
  checkIn: string;   // "YYYY-MM-DD"
  checkOut: string;  // "YYYY-MM-DD"
  rooms: RoomRq[];
  nationality?: string;
  currency?: string;
  travelerNationality?: string;
  travelerCountryOfResidence?: string;
  culture?: string;
}

// ─── Travlinq response shapes (ResponsePackHotel schema) ─────────────────────

interface MetaData {
  success: boolean;
  statusCode?: number;
  statusMessage?: string;
}

interface Facility {
  name?: string;
  type?: string;
  description?: string;
}

interface PropertyInfo {
  providerHotelId?: string;
  hotelName?: string;
  address?: string;
  location?: string;
  latitude?: string;
  longitude?: string;
  imageUrl?: string;
  userRating?: string;
  starRating?: string;
  facilities?: Facility[];
  propertyType?: string;
  cspId?: string;
}

interface RoomRate {
  currency?: string;
  netAmount?: number;
  taxes?: Array<{ name?: string; amount?: number }>;
}

interface RoomFacility {
  name?: string;
  type?: string;
}

interface TravlinqRoom {
  roomIndex?: number;
  roomKey?: string;
  roomId?: string;
  roomTypeName?: string;
  standardizedRoomName?: string;
  bedType?: string;
  maxOccupancy?: number;
  roomRate?: RoomRate;
  roomFacilities?: RoomFacility[];
}

interface TravlinqHotel {
  hotelKey?: string;
  offerId?: string;
  productId?: string;
  totalPrice?: number;
  propertyInfo?: PropertyInfo;
  rooms?: TravlinqRoom[];
}

interface TravlinqSearchResponse {
  meta: MetaData;
  data?: TravlinqHotel[];
  errorDetails?: { message?: string; title?: string };
}

// ─── Our app's Hotel shape (mirrors Prisma Hotel serialised by the route) ────

export interface HotelRow {
  id: string;
  name: string;
  city: string;
  country: string;
  address: string;
  rating: number;
  pricePerNight: number;
  totalRooms: number;
  availableRooms: number;
  amenities: string[];
  images: string[];
  rooms: RoomRow[];
  createdAt: string;
  nights: number;
  estimatedTotal: number;
}

export interface RoomRow {
  id: string;
  hotelId: string;
  roomNumber: string;
  type: "SINGLE" | "DOUBLE" | "SUITE";
  price: number;
  isAvailable: boolean;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function stayNights(checkIn: string, checkOut: string): number {
  const ms = new Date(checkOut).getTime() - new Date(checkIn).getTime();
  return Math.max(1, Math.ceil(ms / (1000 * 60 * 60 * 24)));
}

function mapRoomType(raw: string | undefined): RoomRow["type"] {
  if (!raw) return "SINGLE";
  const upper = raw.toUpperCase();
  if (upper.includes("SUITE")) return "SUITE";
  if (upper.includes("DOUBLE") || upper.includes("TWIN") || upper.includes("DELUXE")) return "DOUBLE";
  return "SINGLE";
}

function mapRoom(room: TravlinqRoom, hotelId: string, index: number): RoomRow {
  const name = room.standardizedRoomName ?? room.roomTypeName ?? "";
  return {
    id: room.roomKey ?? room.roomId ?? `room-${hotelId}-${index}`,
    hotelId,
    roomNumber: String(room.roomIndex ?? index + 1),
    type: mapRoomType(name),
    price: room.roomRate?.netAmount ?? 0,
    isAvailable: true,
  };
}

function mapHotel(hotel: TravlinqHotel, index: number, nights: number, guests: number): HotelRow {
  const info = hotel.propertyInfo;
  const id = hotel.offerId ?? hotel.hotelKey ?? hotel.productId ?? `travlinq-hotel-${index}-${Date.now()}`;

  const name = info?.hotelName ?? "Unknown Hotel";
  const address = info?.address ?? info?.location ?? "";
  const rating = parseFloat(info?.starRating ?? info?.userRating ?? "0") || 0;

  const images = info?.imageUrl ? [info.imageUrl] : [];
  const amenities = (info?.facilities ?? []).map((f) => f.name ?? f.type ?? "").filter(Boolean);

  const rooms = (hotel.rooms ?? []).map((r, i) => mapRoom(r, id, i));

  const cheapestRoomRate = hotel.rooms
    ?.map((r) => r.roomRate?.netAmount ?? 0)
    .filter((p) => p > 0)
    .sort((a, b) => a - b)[0] ?? 0;

  const pricePerNight = nights > 0 && hotel.totalPrice
    ? Math.round(hotel.totalPrice / nights)
    : cheapestRoomRate;

  const estimatedTotal = hotel.totalPrice
    ?? Math.round(pricePerNight * nights * guests * 100) / 100;

  return {
    id,
    name,
    city: "",  // backfilled from search params
    country: "",
    address,
    rating,
    pricePerNight,
    totalRooms: rooms.length || 50,
    availableRooms: rooms.length || 50,
    amenities,
    images,
    rooms,
    createdAt: new Date().toISOString(),
    nights,
    estimatedTotal,
  };
}

// ─── Public API ──────────────────────────────────────────────────────────────

export interface HotelSearchParams {
  city: string;
  checkIn: string;  // "YYYY-MM-DD"
  checkOut: string; // "YYYY-MM-DD"
  guests: number;
}

export async function searchHotels(params: HotelSearchParams): Promise<HotelRow[]> {
  const authHdrs = await getAuthHeaders();
  const headers = {
    ...authHdrs,
    conversationId: randomUUID(),
  };

  const url = `${HOTEL_BASE_URL}/search`;
  const cityCode = toCityCode(params.city);

  const requestBody: HotelSearchCriteria = {
    clientInfo: { cliCompCode: process.env.TRAVLINQ_COMPANY_CODE ?? "" },
    cityCode,
    checkIn: params.checkIn,
    checkOut: params.checkOut,
    rooms: Array.from({ length: params.guests }, () => ({ adults: 1, children: 0 })),
    nationality: "IN",
    currency: "INR",
    travelerNationality: "IN",
    travelerCountryOfResidence: "IN",
    culture: "en",
  };

  console.log("[Travlinq Hotels] SEARCH REQUEST ──────────────────────");
  console.log("[Travlinq Hotels] URL:    ", url);
  console.log("[Travlinq Hotels] Headers:", JSON.stringify(headers, null, 2));
  console.log("[Travlinq Hotels] Body:   ", JSON.stringify(requestBody, null, 2));

  let res: Response;
  let rawText: string;
  try {
    res = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify(requestBody),
      cache: "no-store",
    });
    rawText = await res.text();
  } catch (err) {
    console.error("[Travlinq Hotels] Network error:", err, "— returning mock data");
    return mockHotels(params);
  }

  console.log("[Travlinq Hotels] SEARCH RESPONSE ─────────────────────");
  console.log("[Travlinq Hotels] Status: ", res.status, res.statusText);
  console.log("[Travlinq Hotels] Body:   ", rawText);

  let body: TravlinqSearchResponse;
  try {
    body = JSON.parse(rawText) as TravlinqSearchResponse;
  } catch {
    console.error("[Travlinq Hotels] Response is not JSON — returning mock data:", rawText.slice(0, 300));
    return mockHotels(params);
  }

  if (!res.ok || !body.meta?.success) {
    const msg =
      body.meta?.statusMessage ??
      body.errorDetails?.message ??
      body.errorDetails?.title ??
      `HTTP ${res.status}`;
    console.error(`[Travlinq Hotels] Search failed: ${msg} — returning mock data`);
    return mockHotels(params);
  }

  const hotels = body.data ?? [];
  console.log("[Travlinq Hotels] Total hotels:", hotels.length);
  if (hotels.length > 0) {
    console.log("[Travlinq Hotels] RAW FIRST HOTEL:", JSON.stringify(hotels[0], null, 2));
  }

  if (hotels.length === 0) {
    console.warn("[Travlinq Hotels] No hotels returned — falling back to mock data");
    return mockHotels(params);
  }

  const nights = stayNights(params.checkIn, params.checkOut);
  return hotels.map((h, i) => {
    const row = mapHotel(h, i, nights, params.guests);
    row.city = params.city;
    return row;
  });
}

// ─── Mock fallback ────────────────────────────────────────────────────────────

function mockHotels(params: HotelSearchParams): HotelRow[] {
  const nights = stayNights(params.checkIn, params.checkOut);
  const cityLabel = params.city.charAt(0).toUpperCase() + params.city.slice(1).toLowerCase();

  const mocks: Array<{ name: string; price: number; rating: number; address: string }> = [
    { name: `Taj ${cityLabel}`, price: 8500, rating: 5, address: `Taj Road, ${cityLabel}` },
    { name: `Marriott ${cityLabel}`, price: 6200, rating: 4.5, address: `MG Road, ${cityLabel}` },
    { name: `Ibis ${cityLabel}`, price: 3800, rating: 3.5, address: `Station Road, ${cityLabel}` },
    { name: `OYO Rooms ${cityLabel}`, price: 1200, rating: 3, address: `Market Street, ${cityLabel}` },
  ];

  return mocks.map((m, i) => {
    const id = `mock-hotel-${i + 1}`;
    const room: RoomRow = {
      id: `mock-room-${i + 1}`,
      hotelId: id,
      roomNumber: "101",
      type: m.rating >= 5 ? "SUITE" : m.rating >= 4 ? "DOUBLE" : "SINGLE",
      price: m.price,
      isAvailable: true,
    };
    return {
      id,
      name: m.name,
      city: params.city,
      country: "India",
      address: m.address,
      rating: m.rating,
      pricePerNight: m.price,
      totalRooms: 50,
      availableRooms: 50,
      amenities: ["WiFi", "Breakfast", "Parking"],
      images: [],
      rooms: [room],
      createdAt: new Date().toISOString(),
      nights,
      estimatedTotal: m.price * nights,
    };
  });
}
