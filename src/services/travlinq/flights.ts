import { randomUUID } from "crypto";
import { getAuthHeaders } from "./auth";
import { AIRLINES } from "@/data/airlines";

const FLIGHT_BASE_URL = "https://api.travlinq.provesio.com/api/v1/flight";
const COMPANY_CODE = process.env.TRAVLINQ_COMPANY_CODE ?? "";

// ─── Request shapes ───────────────────────────────────────────────────────────

interface AirCriteria {
  formOfPayment: string;
  travelType?: string;
  clientInfo?: { cliCompCode?: string };
  flightSegments: FlightSegmentRq[];
  passengers: PassengerRq[];
  responseParameters?: { shopResultPreference?: string; responseTimeout?: number };
}

interface FlightSegmentRq {
  departureAirportCode: string;
  arrivalAirportCode: string;
  departureDate: string;
  cabinPreferences: string[];
}

interface PassengerRq {
  id: string;
  ptc: string;
}

// ─── Response shapes ──────────────────────────────────────────────────────────

interface FlightSegmentRs {
  departureAirportCode?: string;
  arrivalAirportCode?: string;
  departureDateTime?: string;
  arrivalDateTime?: string;
  departureDate?: string;
  arrivalDate?: string;
  marketingAirline?: string;
  operatingAirline?: string;
  flightNumber?: string;
  layoverTime?: string;
  cabinPreferences?: string[];
}

interface Journey {
  flight?: {
    flightKey?: string;
    flightInfo?: { duration?: string };
    segmentReference?: { onPoint?: string; offPoint?: string };
    stopQuantity?: number;
  };
  flightSegments?: FlightSegmentRs[];
}

interface Air {
  offerId?: string;
  journey?: Journey[];
  fare?: {
    fareKey?: string;
    currencyCode?: string;
    baseFare?: number;
    totalTax?: number;
    totalFare?: number;
  };
}

interface TravlinqSearchResponse {
  meta: { success: boolean; statusCode?: number; statusMessage?: string };
  data?: Air[];
  errorDetails?: { message?: string; title?: string };
}

// ─── Our app's Flight shape ───────────────────────────────────────────────────

export interface FlightRow {
  id: string;
  airline: string;
  flightNumber: string;
  origin: string;
  destination: string;
  departureTime: string;
  arrivalTime: string;
  price: number;
  totalSeats: number;
  availableSeats: number;
  class: "ECONOMY" | "BUSINESS" | "FIRST";
  status: "SCHEDULED" | "DELAYED" | "CANCELLED" | "COMPLETED";
  stops: number;
  viaCity: string | null;
  createdAt: string;
}

export interface RoundTripOffer {
  id: string;
  outbound: FlightRow;
  inbound: FlightRow;
  totalPrice: number;
  isSameCarrier: boolean;
  /** true = single PNR from airline (came from one travelType:"B" request) */
  isThrough: boolean;
  /** true = cheapest same-carrier pair in the result set */
  bestValue?: boolean;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Resolve the best display airline code.
 * Priority: marketingAirline → operatingAirline → "??"
 * If the marketingAirline is not in our AIRLINES map, fall back to operatingAirline.
 */
function resolveAirlineCode(
  marketingCode: string | undefined,
  operatingCode: string | undefined
): string {
  if (marketingCode && AIRLINES[marketingCode]) return marketingCode;
  if (operatingCode && AIRLINES[operatingCode]) return operatingCode;
  if (marketingCode) return marketingCode;
  if (operatingCode) return operatingCode;
  return "??";
}

function airlineName(code: string): string {
  const info = AIRLINES[code];
  if (info) return `${info.name} (${code})`;
  return code;
}

function mapCabinClass(raw: string | undefined): FlightRow["class"] {
  if (!raw) return "ECONOMY";
  if (raw === "2") return "BUSINESS";
  if (raw === "1") return "FIRST";
  return "ECONOMY";
}

function toIso(raw: string | undefined): string {
  if (!raw) return new Date().toISOString();
  if (raw.includes("T")) return new Date(raw).toISOString();
  return new Date(raw + "T00:00:00Z").toISOString();
}

/** Map a single Journey to a FlightRow. */
function mapJourneyToRow(journey: Journey, price: number, id: string): FlightRow {
  const flight = journey.flight;
  const segments = journey.flightSegments ?? [];
  const firstSeg = segments[0];
  const lastSeg = segments[segments.length - 1] ?? firstSeg;

  const airlineCode = resolveAirlineCode(
    firstSeg?.marketingAirline,
    firstSeg?.operatingAirline,
  );
  const airline = airlineName(airlineCode);

  const flightNumber =
    firstSeg?.flightNumber ??
    flight?.flightKey ??
    `TQ${id}`;

  const origin =
    firstSeg?.departureAirportCode ??
    flight?.segmentReference?.onPoint ??
    "";

  const destination =
    lastSeg?.arrivalAirportCode ??
    flight?.segmentReference?.offPoint ??
    "";

  const departureTime = toIso(firstSeg?.departureDateTime ?? firstSeg?.departureDate);
  const arrivalTime = toIso(lastSeg?.arrivalDateTime ?? lastSeg?.arrivalDate);

  // Single segment = non-stop regardless of stopQuantity (technical/refueling stops don't count)
  const hasMultipleSegments = segments.length > 1;
  const stops = hasMultipleSegments ? segments.length - 1 : 0;
  const viaCity = stops > 0 ? (firstSeg?.arrivalAirportCode ?? null) : null;

  const cabinRaw = firstSeg?.cabinPreferences?.[0];

  return {
    id,
    airline,
    flightNumber,
    origin,
    destination,
    departureTime,
    arrivalTime,
    price,
    totalSeats: 200,
    availableSeats: 200,
    class: mapCabinClass(cabinRaw),
    status: "SCHEDULED",
    stops,
    viaCity,
    createdAt: new Date().toISOString(),
  };
}

function mapAir(air: Air, index: number): FlightRow {
  const journey = air.journey?.[0];
  const id = air.offerId ?? `travlinq-${index}-${Date.now()}`;

  if (!journey) {
    return {
      id,
      airline: "Unknown",
      flightNumber: `TQ${index + 1}`,
      origin: "",
      destination: "",
      departureTime: new Date().toISOString(),
      arrivalTime: new Date().toISOString(),
      price: air.fare?.totalFare ?? 0,
      totalSeats: 200,
      availableSeats: 200,
      class: "ECONOMY",
      status: "SCHEDULED",
      stops: 0,
      viaCity: null,
      createdAt: new Date().toISOString(),
    };
  }

  return mapJourneyToRow(journey, air.fare?.totalFare ?? 0, id);
}

function mapRoundTripAir(air: Air, index: number): RoundTripOffer | null {
  const journeys = air.journey ?? [];
  if (journeys.length < 2) return null;

  const id = air.offerId ?? `rt-${index}-${Date.now()}`;
  const totalPrice = air.fare?.totalFare ?? 0;

  // Legs get price=0; the totalPrice on the offer is what matters
  const outbound = mapJourneyToRow(journeys[0], 0, `${id}-out`);
  const inbound = mapJourneyToRow(journeys[1], 0, `${id}-in`);

  return {
    id,
    outbound,
    inbound,
    totalPrice,
    isSameCarrier: outbound.airline === inbound.airline,
    isThrough: true,
  };
}

function buildPassengers(count: number): PassengerRq[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `pax-${i + 1}`,
    ptc: "ADT",
  }));
}

function cabinCode(cabinClass: FlightSearchParams["cabinClass"]): string {
  if (cabinClass === "BUSINESS") return "2";
  if (cabinClass === "FIRST") return "1";
  return "5";
}

// ─── Public API ───────────────────────────────────────────────────────────────

export interface FlightSearchParams {
  origin: string;
  destination: string;
  date: string;
  returnDate?: string;
  tripType?: "oneway" | "roundtrip_same" | "roundtrip_separate";
  passengers: number;
  cabinClass?: "ECONOMY" | "BUSINESS" | "FIRST";
}

async function fetchAndParse(
  requestBody: AirCriteria
): Promise<TravlinqSearchResponse> {
  const authHdrs = await getAuthHeaders();
  const headers = { ...authHdrs, conversationId: randomUUID() };

  const res = await fetch(`${FLIGHT_BASE_URL}/search`, {
    method: "POST",
    headers,
    body: JSON.stringify(requestBody),
    cache: "no-store",
  });

  const rawText = await res.text();

  let body: TravlinqSearchResponse;
  try {
    body = JSON.parse(rawText) as TravlinqSearchResponse;
  } catch {
    throw new Error(`Travlinq response is not JSON: ${rawText.slice(0, 200)}`);
  }

  if (!res.ok || !body.meta?.success) {
    const msg =
      body.meta?.statusMessage ??
      body.errorDetails?.message ??
      `HTTP ${res.status}`;
    throw new Error(`Travlinq flight search failed: ${msg}`);
  }

  return body;
}

export async function searchFlights(
  params: FlightSearchParams
): Promise<FlightRow[]> {
  const body = await fetchAndParse({
    formOfPayment: "CC",
    travelType: "P",
    clientInfo: { cliCompCode: COMPANY_CODE },
    flightSegments: [
      {
        departureAirportCode: params.origin,
        arrivalAirportCode: params.destination,
        departureDate: params.date,
        cabinPreferences: [cabinCode(params.cabinClass)],
      },
    ],
    passengers: buildPassengers(params.passengers),
    responseParameters: { shopResultPreference: "OPTIMIZED", responseTimeout: 30 },
  });

  const offers = body.data ?? [];

  // Filter out non-INR fares (OMR / other currencies from Oman GDS)
  const inrOffers = offers.filter(
    (o) => !o.fare?.currencyCode || o.fare.currencyCode === "INR"
  );

  const allMapped = inrOffers.map(mapAir);

  // Deduplicate: per unique flightNumber + departureTime, keep cheapest
  const seen = new Map<string, FlightRow>();
  for (const f of allMapped) {
    const key = `${f.flightNumber}|${f.departureTime}`;
    const existing = seen.get(key);
    if (!existing || f.price < existing.price) {
      seen.set(key, f);
    }
  }

  const deduped = Array.from(seen.values()).sort((a, b) => a.price - b.price);
  console.log(`[Flights] ${offers.length} total → ${inrOffers.length} INR → ${deduped.length} unique`);

  return deduped;
}

export async function searchRoundTripFlights(
  params: FlightSearchParams & { returnDate: string }
): Promise<RoundTripOffer[]> {
  const cc = cabinCode(params.cabinClass);

  const requestBody: AirCriteria = {
    formOfPayment: "CC",
    travelType: "B",
    clientInfo: { cliCompCode: COMPANY_CODE },
    flightSegments: [
      {
        departureAirportCode: params.origin,
        arrivalAirportCode: params.destination,
        departureDate: params.date,
        cabinPreferences: [cc],
      },
      {
        departureAirportCode: params.destination,
        arrivalAirportCode: params.origin,
        departureDate: params.returnDate,
        cabinPreferences: [cc],
      },
    ],
    passengers: buildPassengers(params.passengers),
    responseParameters: { shopResultPreference: "OPTIMIZED", responseTimeout: 30 },
  };

  console.log("[RT-Same] Request body:", JSON.stringify(requestBody, null, 2));

  // ── Attempt travelType:"B" ─────────────────────────────────────────────────
  let useFallback = false;
  try {
    const authHdrs = await getAuthHeaders();
    const headers = { ...authHdrs, conversationId: randomUUID() };

    const res = await fetch(`${FLIGHT_BASE_URL}/search`, {
      method: "POST",
      headers,
      body: JSON.stringify(requestBody),
      cache: "no-store",
    });

    const rawText = await res.text();
    console.log(`[RT-Same] HTTP ${res.status} — raw response (first 3000 chars):\n${rawText.slice(0, 3000)}`);

    let parsed: TravlinqSearchResponse;
    try {
      parsed = JSON.parse(rawText) as TravlinqSearchResponse;
    } catch {
      console.error("[RT-Same] Response is not JSON — falling back");
      useFallback = true;
      parsed = { meta: { success: false } };
    }

    if (!res.ok || !parsed.meta?.success) {
      const msg =
        parsed.meta?.statusMessage ??
        parsed.errorDetails?.message ??
        `HTTP ${res.status}`;
      console.warn(`[RT-Same] travelType:"B" failed: ${msg} — falling back to two one-way searches`);
      useFallback = true;
    } else {
      const offers = parsed.data ?? [];
      const inrOffers = offers.filter(
        (o) => !o.fare?.currencyCode || o.fare.currencyCode === "INR",
      );

      const mapped = inrOffers
        .map((air, i) => mapRoundTripAir(air, i))
        .filter((o): o is RoundTripOffer => o !== null);

      const seen = new Map<string, RoundTripOffer>();
      for (const offer of mapped) {
        const key = `${offer.outbound.flightNumber}|${offer.outbound.departureTime}|${offer.inbound.flightNumber}|${offer.inbound.departureTime}`;
        const existing = seen.get(key);
        if (!existing || offer.totalPrice < existing.totalPrice) {
          seen.set(key, offer);
        }
      }

      const deduped = Array.from(seen.values()).sort((a, b) => a.totalPrice - b.totalPrice);
      console.log(
        `[RT-Same] travelType:"B" → ${offers.length} total → ${inrOffers.length} INR → ${deduped.length} unique`,
      );

      if (deduped.length > 0) {
        deduped[0] = { ...deduped[0], bestValue: true };
        return deduped;
      }

      console.warn("[RT-Same] travelType:\"B\" returned 0 usable offers — falling back");
      useFallback = true;
    }
  } catch (err) {
    console.error("[RT-Same] Unexpected error with travelType:\"B\":", err);
    useFallback = true;
  }

  // ── Fallback: two parallel one-way searches, pair by same airline ──────────
  if (useFallback) {
    console.log("[RT-Same] Fallback: running two parallel one-way searches");

    const [outboundFlights, inboundFlights] = await Promise.all([
      searchFlights({
        origin: params.origin,
        destination: params.destination,
        date: params.date,
        passengers: params.passengers,
        cabinClass: params.cabinClass,
      }),
      searchFlights({
        origin: params.destination,
        destination: params.origin,
        date: params.returnDate,
        passengers: params.passengers,
        cabinClass: params.cabinClass,
      }),
    ]);

    console.log(
      `[RT-Same] Fallback: ${outboundFlights.length} outbound × ${inboundFlights.length} inbound`,
    );

    const pairs: RoundTripOffer[] = [];
    for (const out of outboundFlights) {
      for (const inn of inboundFlights) {
        if (out.airline === inn.airline) {
          pairs.push({
            id: `fallback-${out.id}-${inn.id}`,
            outbound: out,
            inbound: inn,
            totalPrice: out.price + inn.price,
            isSameCarrier: true,
            isThrough: false,
            bestValue: false,
          });
        }
      }
    }

    pairs.sort((a, b) => a.totalPrice - b.totalPrice);
    if (pairs[0]) pairs[0] = { ...pairs[0], bestValue: true };

    console.log(`[RT-Same] Fallback: ${pairs.length} same-carrier pairs found`);
    return pairs;
  }

  return [];
}
