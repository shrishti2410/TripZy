export type MockFlightClass = "ECONOMY" | "BUSINESS" | "FIRST";

export type MockFlight = {
  id: string;
  airline: string;
  flightNumber: string;
  origin: string;
  destination: string;
  departureTime: Date;
  arrivalTime: Date;
  price: number;
  totalSeats: number;
  availableSeats: number;
  class: MockFlightClass;
  /** Number of stops (0 = non-stop). */
  stops?: number;
  /** City code of the via/stopover city, if any. */
  viaCity?: string | null;
  status: "SCHEDULED";
};

export type MockHotel = {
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
};

function atIST(year: number, month: number, day: number, hour: number, minute: number) {
  return new Date(Date.UTC(year, month - 1, day, hour - 5, minute - 30));
}

/** 20 flights: BOM/DEL/BLR ↔ DXB/SIN/LHR/JFK — mix of Air India, IndiGo, Emirates */
export const mockFlights: MockFlight[] = [
  {
    id: "flt-bom-dxb-ai301",
    airline: "Air India",
    flightNumber: "AI301",
    origin: "BOM",
    destination: "DXB",
    departureTime: atIST(2026, 4, 2, 2, 15),
    arrivalTime: atIST(2026, 4, 2, 4, 0),
    price: 18900,
    totalSeats: 180,
    availableSeats: 142,
    class: "ECONOMY",
    status: "SCHEDULED",
  },
  {
    id: "flt-bom-sin-6e201",
    airline: "IndiGo",
    flightNumber: "6E201",
    origin: "BOM",
    destination: "SIN",
    departureTime: atIST(2026, 4, 3, 23, 40),
    arrivalTime: atIST(2026, 4, 4, 7, 25),
    price: 15600,
    totalSeats: 186,
    availableSeats: 88,
    stops: 1,
    class: "ECONOMY",
    status: "SCHEDULED",
  },
  {
    id: "flt-bom-lhr-ai161",
    airline: "Air India",
    flightNumber: "AI161",
    origin: "BOM",
    destination: "LHR",
    departureTime: atIST(2026, 4, 5, 13, 30),
    arrivalTime: atIST(2026, 4, 5, 18, 45),
    price: 52400,
    totalSeats: 42,
    availableSeats: 9,
    stops: 0,
    class: "FIRST",
    status: "SCHEDULED",
  },
  {
    id: "flt-bom-jfk-ai119",
    airline: "Air India",
    flightNumber: "AI119",
    origin: "BOM",
    destination: "JFK",
    departureTime: atIST(2026, 4, 6, 1, 10),
    arrivalTime: atIST(2026, 4, 6, 14, 20),
    price: 67800,
    totalSeats: 256,
    availableSeats: 41,
    class: "ECONOMY",
    status: "SCHEDULED",
  },
  {
    id: "flt-del-dxb-ek511",
    airline: "Emirates",
    flightNumber: "EK511",
    origin: "DEL",
    destination: "DXB",
    departureTime: atIST(2026, 4, 2, 4, 25),
    arrivalTime: atIST(2026, 4, 2, 6, 35),
    price: 14200,
    totalSeats: 360,
    availableSeats: 201,
    class: "ECONOMY",
    status: "SCHEDULED",
  },
  {
    id: "flt-del-sin-6e502",
    airline: "IndiGo",
    flightNumber: "6E502",
    origin: "DEL",
    destination: "SIN",
    departureTime: atIST(2026, 4, 4, 22, 50),
    arrivalTime: atIST(2026, 4, 5, 7, 5),
    price: 16800,
    totalSeats: 186,
    availableSeats: 112,
    stops: 1,
    class: "ECONOMY",
    status: "SCHEDULED",
  },
  {
    id: "flt-del-lhr-ai111",
    airline: "Air India",
    flightNumber: "AI111",
    origin: "DEL",
    destination: "LHR",
    departureTime: atIST(2026, 4, 7, 14, 0),
    arrivalTime: atIST(2026, 4, 7, 19, 10),
    price: 49800,
    totalSeats: 42,
    availableSeats: 6,
    class: "BUSINESS",
    status: "SCHEDULED",
  },
  {
    id: "flt-del-jfk-ek225",
    airline: "Emirates",
    flightNumber: "EK225",
    origin: "DEL",
    destination: "JFK",
    departureTime: atIST(2026, 4, 8, 3, 55),
    arrivalTime: atIST(2026, 4, 8, 14, 40),
    price: 71200,
    totalSeats: 354,
    availableSeats: 67,
    class: "ECONOMY",
    status: "SCHEDULED",
  },
  {
    id: "flt-blr-dxb-6e95",
    airline: "IndiGo",
    flightNumber: "6E95",
    origin: "BLR",
    destination: "DXB",
    departureTime: atIST(2026, 4, 3, 20, 5),
    arrivalTime: atIST(2026, 4, 3, 22, 35),
    price: 17500,
    totalSeats: 186,
    availableSeats: 54,
    class: "ECONOMY",
    status: "SCHEDULED",
  },
  {
    id: "flt-blr-sin-ai234",
    airline: "Air India",
    flightNumber: "AI234",
    origin: "BLR",
    destination: "SIN",
    departureTime: atIST(2026, 4, 5, 0, 35),
    arrivalTime: atIST(2026, 4, 5, 7, 50),
    price: 14900,
    totalSeats: 180,
    availableSeats: 33,
    class: "ECONOMY",
    status: "SCHEDULED",
  },
  {
    id: "flt-blr-lhr-ek567",
    airline: "Emirates",
    flightNumber: "EK567",
    origin: "BLR",
    destination: "LHR",
    departureTime: atIST(2026, 4, 9, 4, 20),
    arrivalTime: atIST(2026, 4, 9, 10, 0),
    price: 55100,
    totalSeats: 302,
    availableSeats: 78,
    stops: 1,
    class: "ECONOMY",
    status: "SCHEDULED",
  },
  {
    id: "flt-blr-jfk-ai173",
    airline: "Air India",
    flightNumber: "AI173",
    origin: "BLR",
    destination: "JFK",
    departureTime: atIST(2026, 4, 10, 2, 40),
    arrivalTime: atIST(2026, 4, 10, 16, 15),
    price: 68900,
    totalSeats: 256,
    availableSeats: 22,
    class: "ECONOMY",
    status: "SCHEDULED",
  },
  {
    id: "flt-bom-dxb-ek501",
    airline: "Emirates",
    flightNumber: "EK501",
    origin: "BOM",
    destination: "DXB",
    departureTime: atIST(2026, 4, 11, 19, 25),
    arrivalTime: atIST(2026, 4, 11, 21, 5),
    price: 22100,
    totalSeats: 42,
    availableSeats: 14,
    class: "BUSINESS",
    status: "SCHEDULED",
  },
  {
    id: "flt-del-sin-ai380",
    airline: "Air India",
    flightNumber: "AI380",
    origin: "DEL",
    destination: "SIN",
    departureTime: atIST(2026, 4, 12, 11, 15),
    arrivalTime: atIST(2026, 4, 12, 19, 40),
    price: 19200,
    totalSeats: 180,
    availableSeats: 95,
    class: "ECONOMY",
    status: "SCHEDULED",
  },
  {
    id: "flt-blr-dxb-ai994",
    airline: "Air India",
    flightNumber: "AI994",
    origin: "BLR",
    destination: "DXB",
    departureTime: atIST(2026, 4, 13, 9, 50),
    arrivalTime: atIST(2026, 4, 13, 12, 20),
    price: 18100,
    totalSeats: 180,
    availableSeats: 120,
    class: "ECONOMY",
    status: "SCHEDULED",
  },
  {
    id: "flt-bom-lhr-6e8001",
    airline: "IndiGo",
    flightNumber: "6E8001",
    origin: "BOM",
    destination: "LHR",
    departureTime: atIST(2026, 4, 14, 5, 0),
    arrivalTime: atIST(2026, 4, 14, 11, 30),
    price: 38900,
    totalSeats: 186,
    availableSeats: 44,
    class: "ECONOMY",
    status: "SCHEDULED",
  },
  {
    id: "flt-del-dxb-6e33",
    airline: "IndiGo",
    flightNumber: "6E33",
    origin: "DEL",
    destination: "DXB",
    departureTime: atIST(2026, 4, 15, 18, 40),
    arrivalTime: atIST(2026, 4, 15, 20, 55),
    price: 13800,
    totalSeats: 186,
    availableSeats: 156,
    class: "ECONOMY",
    status: "SCHEDULED",
  },
  {
    id: "flt-blr-sin-ek349",
    airline: "Emirates",
    flightNumber: "EK349",
    origin: "BLR",
    destination: "SIN",
    departureTime: atIST(2026, 4, 16, 22, 10),
    arrivalTime: atIST(2026, 4, 17, 5, 40),
    price: 20100,
    totalSeats: 302,
    availableSeats: 91,
    stops: 1,
    class: "ECONOMY",
    status: "SCHEDULED",
  },
  {
    id: "flt-bom-jfk-ek209",
    airline: "Emirates",
    flightNumber: "EK209",
    origin: "BOM",
    destination: "JFK",
    departureTime: atIST(2026, 4, 17, 4, 15),
    arrivalTime: atIST(2026, 4, 17, 18, 50),
    price: 74500,
    totalSeats: 42,
    availableSeats: 8,
    class: "BUSINESS",
    status: "SCHEDULED",
  },
  {
    id: "flt-del-lhr-6e7002",
    airline: "IndiGo",
    flightNumber: "6E7002",
    origin: "DEL",
    destination: "LHR",
    departureTime: atIST(2026, 4, 18, 8, 30),
    arrivalTime: atIST(2026, 4, 18, 14, 45),
    price: 41200,
    totalSeats: 186,
    availableSeats: 61,
    class: "ECONOMY",
    status: "SCHEDULED",
  },
];

/** Stable Unsplash URLs for hotel galleries */
const HOTEL_IMAGES = [
  "https://images.unsplash.com/photo-1566070478-9663-ee59a47c25b8?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1564501049412-5f7568550eaf?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1582719508461-467c89b7dd7b?auto=format&fit=crop&w=1200&q=80",
] as const;

function hotelGallery(seed: number) {
  const n = HOTEL_IMAGES.length;
  return [
    HOTEL_IMAGES[seed % n],
    HOTEL_IMAGES[(seed + 1) % n],
    HOTEL_IMAGES[(seed + 2) % n],
  ];
}

export const mockHotels: MockHotel[] = [
  {
    id: "htl-mum-taj-001",
    name: "The Taj Mahal Palace",
    city: "Mumbai",
    country: "India",
    address: "Apollo Bunder, Colaba, Mumbai 400001",
    rating: 4.8,
    pricePerNight: 28500,
    totalRooms: 560,
    availableRooms: 42,
    amenities: ["WiFi", "Pool", "Spa", "Butler", "Sea view", "Concierge", "Fine dining"],
    images: hotelGallery(0),
  },
  {
    id: "htl-mum-oberoi-002",
    name: "The Oberoi Mumbai",
    city: "Mumbai",
    country: "India",
    address: "Nariman Point, Mumbai 400021",
    rating: 4.7,
    pricePerNight: 22400,
    totalRooms: 287,
    availableRooms: 28,
    amenities: ["WiFi", "Spa", "Gym", "Harbour view", "Business centre"],
    images: hotelGallery(1),
  },
  {
    id: "htl-mum-stregis-003",
    name: "The St. Regis Mumbai",
    city: "Mumbai",
    country: "India",
    address: "Lower Parel, Mumbai 400013",
    rating: 4.6,
    pricePerNight: 19800,
    totalRooms: 395,
    availableRooms: 35,
    amenities: ["WiFi", "Rooftop pool", "Spa", "Club lounge", "Valet"],
    images: hotelGallery(2),
  },
  {
    id: "htl-goa-marriott-004",
    name: "Goa Marriott Resort & Spa",
    city: "Goa",
    country: "India",
    address: "Miramar Beach, Panaji 403001",
    rating: 4.5,
    pricePerNight: 14200,
    totalRooms: 180,
    availableRooms: 22,
    amenities: ["Beach access", "Pool", "Spa", "Water sports", "Kids club", "WiFi"],
    images: hotelGallery(3),
  },
  {
    id: "htl-goa-leela-005",
    name: "The Leela Goa",
    city: "Goa",
    country: "India",
    address: "Cavelossim, Mobor, South Goa 403731",
    rating: 4.8,
    pricePerNight: 26800,
    totalRooms: 206,
    availableRooms: 14,
    amenities: ["Private beach", "Golf", "Spa", "Pool villas", "WiFi", "Fine dining"],
    images: hotelGallery(4),
  },
  {
    id: "htl-goa-w-006",
    name: "W Goa",
    city: "Goa",
    country: "India",
    address: "Vagator Beach, Bardez 403509",
    rating: 4.6,
    pricePerNight: 21500,
    totalRooms: 160,
    availableRooms: 19,
    amenities: ["Pool", "Nightlife", "Spa", "Beach club", "WiFi"],
    images: hotelGallery(5),
  },
  {
    id: "htl-del-itc-007",
    name: "ITC Maurya, New Delhi",
    city: "Delhi",
    country: "India",
    address: "Sardar Patel Marg, Chanakyapuri 110021",
    rating: 4.7,
    pricePerNight: 19800,
    totalRooms: 437,
    availableRooms: 31,
    amenities: ["WiFi", "Spa", "Multiple restaurants", "Club floor", "Airport transfer"],
    images: hotelGallery(6),
  },
  {
    id: "htl-del-imperial-008",
    name: "The Imperial New Delhi",
    city: "Delhi",
    country: "India",
    address: "Janpath, Connaught Place 110001",
    rating: 4.8,
    pricePerNight: 25600,
    totalRooms: 235,
    availableRooms: 18,
    amenities: ["Heritage suites", "Spa", "Colonial bar", "WiFi", "Concierge"],
    images: hotelGallery(7),
  },
  {
    id: "htl-del-lodhi-009",
    name: "The Lodhi",
    city: "Delhi",
    country: "India",
    address: "Lodhi Road, New Delhi 110003",
    rating: 4.6,
    pricePerNight: 17200,
    totalRooms: 200,
    availableRooms: 24,
    amenities: ["Private plunge pools", "Spa", "Gym", "WiFi", "Art collection"],
    images: hotelGallery(8),
  },
  {
    id: "htl-dxb-address-010",
    name: "Address Dubai Marina",
    city: "Dubai",
    country: "UAE",
    address: "Dubai Marina, Dubai",
    rating: 4.7,
    pricePerNight: 980,
    totalRooms: 200,
    availableRooms: 45,
    amenities: ["Infinity pool", "Marina view", "Spa", "WiFi", "Metro access"],
    images: hotelGallery(9),
  },
  {
    id: "htl-dxb-atlantis-011",
    name: "Atlantis The Palm",
    city: "Dubai",
    country: "UAE",
    address: "Crescent Road, Palm Jumeirah",
    rating: 4.8,
    pricePerNight: 1850,
    totalRooms: 1539,
    availableRooms: 112,
    amenities: ["Aquaventure", "Aquarium", "Private beach", "Spa", "Kids", "WiFi"],
    images: hotelGallery(10),
  },
  {
    id: "htl-dxb-jw-012",
    name: "JW Marriott Marquis Dubai",
    city: "Dubai",
    country: "UAE",
    address: "Sheikh Zayed Road, Business Bay",
    rating: 4.7,
    pricePerNight: 720,
    totalRooms: 1608,
    availableRooms: 203,
    amenities: ["Twin towers", "Spa", "Multiple restaurants", "WiFi", "Sky lounge"],
    images: hotelGallery(11),
  },
  {
    id: "htl-sin-mbs-013",
    name: "Marina Bay Sands",
    city: "Singapore",
    country: "Singapore",
    address: "10 Bayfront Avenue, 018956",
    rating: 4.8,
    pricePerNight: 680,
    totalRooms: 2561,
    availableRooms: 178,
    amenities: ["SkyPark", "Infinity pool", "Casino", "Mall", "WiFi", "Multiple dining"],
    images: hotelGallery(12),
  },
  {
    id: "htl-sin-raffles-014",
    name: "Raffles Singapore",
    city: "Singapore",
    country: "Singapore",
    address: "1 Beach Road, 189673",
    rating: 4.9,
    pricePerNight: 920,
    totalRooms: 115,
    availableRooms: 9,
    amenities: ["Heritage suites", "Long Bar", "Butler", "Spa", "WiFi"],
    images: hotelGallery(13),
  },
  {
    id: "htl-sin-fullerton-015",
    name: "The Fullerton Hotel Singapore",
    city: "Singapore",
    country: "Singapore",
    address: "1 Fullerton Square, 049178",
    rating: 4.7,
    pricePerNight: 540,
    totalRooms: 400,
    availableRooms: 52,
    amenities: ["River view", "Heritage building", "Spa", "WiFi", "Fine dining"],
    images: hotelGallery(14),
  },
];

/** YYYY-MM-DD in Asia/Kolkata (matches typical India travel search). */
function dateKeyIST(d: Date) {
  return d.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
}

function parseDateInput(value: string | Date): Date {
  if (value instanceof Date) return new Date(value.getTime());
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) {
    throw new Error(`Invalid date: ${value}`);
  }
  return d;
}

/**
 * Filter flights by route, departure calendar day, and seat availability.
 */
export function searchFlights(
  origin: string,
  destination: string,
  date: string | Date,
  passengers: number,
  flights: MockFlight[] = mockFlights,
) {
  const trimmed = typeof date === "string" ? date.trim() : "";
  const targetKey =
    typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(trimmed)
      ? trimmed
      : dateKeyIST(parseDateInput(date));
  const o = origin.trim().toUpperCase();
  const dest = destination.trim().toUpperCase();
  return flights.filter((f) => {
    if (f.origin !== o || f.destination !== dest) return false;
    if (f.availableSeats < passengers) return false;
    return dateKeyIST(f.departureTime) === targetKey;
  });
}

function nightsBetween(checkIn: Date, checkOut: Date) {
  const ms = checkOut.getTime() - checkIn.getTime();
  return Math.max(1, Math.ceil(ms / (1000 * 60 * 60 * 24)));
}

/**
 * Filter hotels by city, minimum rooms, and optional stay window (price estimate uses night count).
 */
export function searchHotels(
  city: string,
  checkIn: string | Date,
  checkOut: string | Date,
  rooms: number,
  hotels: MockHotel[] = mockHotels,
) {
  const inDate = parseDateInput(checkIn);
  const outDate = parseDateInput(checkOut);
  if (outDate <= inDate) {
    throw new Error("checkOut must be after checkIn");
  }
  const cityNorm = city.trim().toLowerCase();
  const nights = nightsBetween(inDate, outDate);

  return hotels
    .filter((h) => h.city.toLowerCase() === cityNorm && h.availableRooms >= rooms)
    .map((h) => ({
      hotel: h,
      nights,
      estimatedTotal: Math.round(h.pricePerNight * nights * rooms * 100) / 100,
    }));
}
