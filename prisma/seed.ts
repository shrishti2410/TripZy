import {
  BookingStatus,
  BookingType,
  FlightClass,
  FlightStatus,
  PaymentStatus,
  PrismaClient,
  Role,
  RoomType,
} from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  // ── clean up (dependency order: bookings → rooms → hotels/flights/users) ──
  await prisma.booking.deleteMany();
  await prisma.room.deleteMany();
  await prisma.hotel.deleteMany();
  await prisma.flight.deleteMany();
  await prisma.user.deleteMany();

  // ── users ─────────────────────────────────────────────────────────────────
  const [user1] = await Promise.all([
    prisma.user.create({
      data: {
        email: "alice@example.com",
        name: "Alice Sharma",
        password: await bcrypt.hash("password123", 10),
        role: Role.USER,
      },
    }),
    prisma.user.create({
      data: {
        email: "bob@example.com",
        name: "Bob Mehta",
        password: await bcrypt.hash("password123", 10),
        role: Role.USER,
      },
    }),
  ]);

  // ── date helpers ──────────────────────────────────────────────────────────
  function at(days: number, hour: number, minute = 0): Date {
    const d = new Date();
    d.setDate(d.getDate() + days);
    d.setHours(hour, minute, 0, 0);
    return d;
  }

  // ── 15 flights covering major Indian routes ───────────────────────────────
  const flights = await Promise.all([
    // 1. DEL → BOM | Economy | Non-stop | upcoming
    prisma.flight.create({
      data: {
        airline: "Air India",
        flightNumber: "AI-202",
        origin: "DEL",
        destination: "BOM",
        departureTime: at(7, 6, 15),
        arrivalTime: at(7, 8, 20),
        price: 4500,
        totalSeats: 180,
        availableSeats: 124,
        class: FlightClass.ECONOMY,
        status: FlightStatus.SCHEDULED,
        stops: 0,
      },
    }),
    // 2. DEL → BOM | Business | Non-stop | upcoming
    prisma.flight.create({
      data: {
        airline: "Vistara",
        flightNumber: "UK-990",
        origin: "DEL",
        destination: "BOM",
        departureTime: at(7, 9, 0),
        arrivalTime: at(7, 11, 10),
        price: 12500,
        totalSeats: 30,
        availableSeats: 8,
        class: FlightClass.BUSINESS,
        status: FlightStatus.SCHEDULED,
        stops: 0,
      },
    }),
    // 3. BOM → BLR | Economy | Non-stop | upcoming
    prisma.flight.create({
      data: {
        airline: "IndiGo",
        flightNumber: "6E-441",
        origin: "BOM",
        destination: "BLR",
        departureTime: at(14, 10, 30),
        arrivalTime: at(14, 12, 5),
        price: 3200,
        totalSeats: 186,
        availableSeats: 98,
        class: FlightClass.ECONOMY,
        status: FlightStatus.SCHEDULED,
        stops: 0,
      },
    }),
    // 4. BLR → DEL | Business | past (completed)
    prisma.flight.create({
      data: {
        airline: "Vistara",
        flightNumber: "UK-820",
        origin: "BLR",
        destination: "DEL",
        departureTime: at(-30, 14, 0),
        arrivalTime: at(-30, 16, 45),
        price: 12000,
        totalSeats: 150,
        availableSeats: 45,
        class: FlightClass.BUSINESS,
        status: FlightStatus.COMPLETED,
        stops: 0,
      },
    }),
    // 5. DEL → GOI | Economy | Non-stop | upcoming
    prisma.flight.create({
      data: {
        airline: "SpiceJet",
        flightNumber: "SG-116",
        origin: "DEL",
        destination: "GOI",
        departureTime: at(21, 7, 45),
        arrivalTime: at(21, 10, 0),
        price: 5800,
        totalSeats: 180,
        availableSeats: 67,
        class: FlightClass.ECONOMY,
        status: FlightStatus.SCHEDULED,
        stops: 0,
      },
    }),
    // 6. BOM → DEL | First class | upcoming
    prisma.flight.create({
      data: {
        airline: "Air India",
        flightNumber: "AI-101",
        origin: "BOM",
        destination: "DEL",
        departureTime: at(3, 8, 0),
        arrivalTime: at(3, 10, 5),
        price: 28000,
        totalSeats: 8,
        availableSeats: 3,
        class: FlightClass.FIRST,
        status: FlightStatus.SCHEDULED,
        stops: 0,
      },
    }),
    // 7. DEL → HYD | Economy | 1 stop via BOM | upcoming
    prisma.flight.create({
      data: {
        airline: "IndiGo",
        flightNumber: "6E-2341",
        origin: "DEL",
        destination: "HYD",
        departureTime: at(10, 5, 30),
        arrivalTime: at(10, 12, 45),
        price: 5200,
        totalSeats: 186,
        availableSeats: 142,
        class: FlightClass.ECONOMY,
        status: FlightStatus.SCHEDULED,
        stops: 1,
        viaCity: "BOM",
      },
    }),
    // 8. DEL → HYD | Economy | Non-stop | upcoming
    prisma.flight.create({
      data: {
        airline: "Akasa Air",
        flightNumber: "QP-1405",
        origin: "DEL",
        destination: "HYD",
        departureTime: at(10, 14, 0),
        arrivalTime: at(10, 16, 30),
        price: 4800,
        totalSeats: 180,
        availableSeats: 95,
        class: FlightClass.ECONOMY,
        status: FlightStatus.SCHEDULED,
        stops: 0,
      },
    }),
    // 9. BOM → CCU | Economy | 1 stop via BLR | upcoming
    prisma.flight.create({
      data: {
        airline: "Air India",
        flightNumber: "AI-766",
        origin: "BOM",
        destination: "CCU",
        departureTime: at(5, 8, 20),
        arrivalTime: at(5, 16, 10),
        price: 6400,
        totalSeats: 180,
        availableSeats: 58,
        class: FlightClass.ECONOMY,
        status: FlightStatus.SCHEDULED,
        stops: 1,
        viaCity: "BLR",
      },
    }),
    // 10. DEL → CCU | Economy | Non-stop | upcoming
    prisma.flight.create({
      data: {
        airline: "IndiGo",
        flightNumber: "6E-5307",
        origin: "DEL",
        destination: "CCU",
        departureTime: at(12, 7, 0),
        arrivalTime: at(12, 9, 30),
        price: 3800,
        totalSeats: 186,
        availableSeats: 110,
        class: FlightClass.ECONOMY,
        status: FlightStatus.SCHEDULED,
        stops: 0,
      },
    }),
    // 11. BLR → MAA | Economy | Non-stop | upcoming
    prisma.flight.create({
      data: {
        airline: "SpiceJet",
        flightNumber: "SG-442",
        origin: "BLR",
        destination: "MAA",
        departureTime: at(8, 11, 30),
        arrivalTime: at(8, 12, 30),
        price: 2200,
        totalSeats: 180,
        availableSeats: 145,
        class: FlightClass.ECONOMY,
        status: FlightStatus.SCHEDULED,
        stops: 0,
      },
    }),
    // 12. DEL → BLR | Economy | Non-stop | upcoming
    prisma.flight.create({
      data: {
        airline: "Vistara",
        flightNumber: "UK-831",
        origin: "DEL",
        destination: "BLR",
        departureTime: at(9, 6, 0),
        arrivalTime: at(9, 8, 45),
        price: 4100,
        totalSeats: 150,
        availableSeats: 72,
        class: FlightClass.ECONOMY,
        status: FlightStatus.SCHEDULED,
        stops: 0,
      },
    }),
    // 13. HYD → BOM | Economy | Non-stop | upcoming
    prisma.flight.create({
      data: {
        airline: "IndiGo",
        flightNumber: "6E-189",
        origin: "HYD",
        destination: "BOM",
        departureTime: at(6, 13, 30),
        arrivalTime: at(6, 15, 20),
        price: 2900,
        totalSeats: 186,
        availableSeats: 138,
        class: FlightClass.ECONOMY,
        status: FlightStatus.SCHEDULED,
        stops: 0,
      },
    }),
    // 14. BOM → HYD | Business | Non-stop | upcoming
    prisma.flight.create({
      data: {
        airline: "Vistara",
        flightNumber: "UK-415",
        origin: "BOM",
        destination: "HYD",
        departureTime: at(15, 16, 0),
        arrivalTime: at(15, 17, 50),
        price: 9500,
        totalSeats: 30,
        availableSeats: 12,
        class: FlightClass.BUSINESS,
        status: FlightStatus.SCHEDULED,
        stops: 0,
      },
    }),
    // 15. MAA → DEL | Economy | 1 stop via HYD | upcoming
    prisma.flight.create({
      data: {
        airline: "Air India",
        flightNumber: "AI-543",
        origin: "MAA",
        destination: "DEL",
        departureTime: at(18, 9, 15),
        arrivalTime: at(18, 16, 45),
        price: 5500,
        totalSeats: 180,
        availableSeats: 89,
        class: FlightClass.ECONOMY,
        status: FlightStatus.SCHEDULED,
        stops: 1,
        viaCity: "HYD",
      },
    }),
  ]);

  // ── 8 hotels across 4 cities ──────────────────────────────────────────────
  const [oberoi, taj, leela, trident, itcGrand, radisson, hyattHyd, mariottCcu] = await Promise.all([
    // 1. Delhi — 5-star luxury
    prisma.hotel.create({
      data: {
        name: "The Oberoi New Delhi",
        city: "Delhi",
        country: "India",
        address: "Dr. Zakir Hussain Marg, New Delhi 110003",
        rating: 5.0,
        pricePerNight: 15000,
        totalRooms: 220,
        availableRooms: 34,
        amenities: ["Free WiFi", "Pool", "Spa", "Fitness Centre", "Restaurant", "Parking", "Room Service", "Airport Shuttle"],
        images: [],
        rooms: {
          create: [
            { roomNumber: "101", type: RoomType.SINGLE, price: 12000, isAvailable: true },
            { roomNumber: "201", type: RoomType.DOUBLE, price: 15000, isAvailable: false },
            { roomNumber: "202", type: RoomType.DOUBLE, price: 15000, isAvailable: true },
            { roomNumber: "301", type: RoomType.SUITE,  price: 35000, isAvailable: true },
          ],
        },
      },
      include: { rooms: true },
    }),
    // 2. Mumbai — 5-star luxury
    prisma.hotel.create({
      data: {
        name: "Taj Mahal Palace",
        city: "Mumbai",
        country: "India",
        address: "Apollo Bunder, Colaba, Mumbai 400001",
        rating: 4.9,
        pricePerNight: 18000,
        totalRooms: 285,
        availableRooms: 22,
        amenities: ["Free WiFi", "Pool", "Spa", "Fitness Centre", "Restaurant", "Bar", "Room Service", "Breakfast"],
        images: [],
        rooms: {
          create: [
            { roomNumber: "102", type: RoomType.SINGLE, price: 14000, isAvailable: true },
            { roomNumber: "202", type: RoomType.DOUBLE, price: 18000, isAvailable: true },
            { roomNumber: "203", type: RoomType.DOUBLE, price: 18000, isAvailable: false },
            { roomNumber: "302", type: RoomType.SUITE,  price: 45000, isAvailable: true },
          ],
        },
      },
      include: { rooms: true },
    }),
    // 3. Bangalore — 5-star
    prisma.hotel.create({
      data: {
        name: "The Leela Palace Bengaluru",
        city: "Bangalore",
        country: "India",
        address: "23 HAL Airport Road, Bengaluru 560008",
        rating: 4.8,
        pricePerNight: 12000,
        totalRooms: 254,
        availableRooms: 41,
        amenities: ["Free WiFi", "Pool", "Spa", "Fitness Centre", "Restaurant", "Bar", "Breakfast", "Parking"],
        images: [],
        rooms: {
          create: [
            { roomNumber: "103", type: RoomType.SINGLE, price: 9000,  isAvailable: true },
            { roomNumber: "203", type: RoomType.DOUBLE, price: 12000, isAvailable: true },
            { roomNumber: "303", type: RoomType.SUITE,  price: 28000, isAvailable: true },
          ],
        },
      },
      include: { rooms: true },
    }),
    // 4. Mumbai — 4-star business
    prisma.hotel.create({
      data: {
        name: "Trident Nariman Point",
        city: "Mumbai",
        country: "India",
        address: "Nariman Point, Mumbai 400021",
        rating: 4.3,
        pricePerNight: 8500,
        totalRooms: 560,
        availableRooms: 78,
        amenities: ["Free WiFi", "Pool", "Fitness Centre", "Restaurant", "Room Service", "Parking"],
        images: [],
        rooms: {
          create: [
            { roomNumber: "104", type: RoomType.SINGLE, price: 7000,  isAvailable: true },
            { roomNumber: "204", type: RoomType.DOUBLE, price: 8500,  isAvailable: true },
            { roomNumber: "304", type: RoomType.SUITE,  price: 18000, isAvailable: false },
          ],
        },
      },
      include: { rooms: true },
    }),
    // 5. Delhi — 5-star heritage
    prisma.hotel.create({
      data: {
        name: "ITC Grand Bharat",
        city: "Delhi",
        country: "India",
        address: "Golf Course Road, Gurugram, Haryana 122003",
        rating: 4.7,
        pricePerNight: 20000,
        totalRooms: 102,
        availableRooms: 15,
        amenities: ["Free WiFi", "Pool", "Spa", "Fitness Centre", "Multiple Restaurants", "Bar", "Parking", "Breakfast"],
        images: [],
        rooms: {
          create: [
            { roomNumber: "105", type: RoomType.SINGLE, price: 16000, isAvailable: true },
            { roomNumber: "205", type: RoomType.DOUBLE, price: 20000, isAvailable: true },
            { roomNumber: "305", type: RoomType.SUITE,  price: 50000, isAvailable: true },
          ],
        },
      },
      include: { rooms: true },
    }),
    // 6. Bangalore — 4-star budget
    prisma.hotel.create({
      data: {
        name: "Radisson Blu Bengaluru",
        city: "Bangalore",
        country: "India",
        address: "4 Millers Road, Bengaluru 560052",
        rating: 4.1,
        pricePerNight: 6500,
        totalRooms: 178,
        availableRooms: 56,
        amenities: ["Free WiFi", "Pool", "Fitness Centre", "Restaurant", "Parking"],
        images: [],
        rooms: {
          create: [
            { roomNumber: "106", type: RoomType.SINGLE, price: 5000, isAvailable: true },
            { roomNumber: "206", type: RoomType.DOUBLE, price: 6500, isAvailable: true },
            { roomNumber: "306", type: RoomType.SUITE,  price: 14000, isAvailable: true },
          ],
        },
      },
      include: { rooms: true },
    }),
    // 7. Hyderabad — 5-star
    prisma.hotel.create({
      data: {
        name: "Hyatt Hyderabad Gachibowli",
        city: "Hyderabad",
        country: "India",
        address: "Nanakramguda, Financial District, Hyderabad 500032",
        rating: 4.5,
        pricePerNight: 9000,
        totalRooms: 232,
        availableRooms: 62,
        amenities: ["Free WiFi", "Pool", "Spa", "Fitness Centre", "Restaurant", "Bar", "Room Service"],
        images: [],
        rooms: {
          create: [
            { roomNumber: "107", type: RoomType.SINGLE, price: 7500,  isAvailable: true },
            { roomNumber: "207", type: RoomType.DOUBLE, price: 9000,  isAvailable: true },
            { roomNumber: "307", type: RoomType.SUITE,  price: 22000, isAvailable: true },
          ],
        },
      },
      include: { rooms: true },
    }),
    // 8. Kolkata — 4-star
    prisma.hotel.create({
      data: {
        name: "JW Marriott Kolkata",
        city: "Kolkata",
        country: "India",
        address: "4A JBS Haldane Avenue, Kolkata 700046",
        rating: 4.4,
        pricePerNight: 7800,
        totalRooms: 281,
        availableRooms: 48,
        amenities: ["Free WiFi", "Pool", "Spa", "Fitness Centre", "Restaurant", "Bar", "Breakfast", "Parking"],
        images: [],
        rooms: {
          create: [
            { roomNumber: "108", type: RoomType.SINGLE, price: 6200, isAvailable: true },
            { roomNumber: "208", type: RoomType.DOUBLE, price: 7800, isAvailable: true },
            { roomNumber: "308", type: RoomType.SUITE,  price: 18000, isAvailable: false },
          ],
        },
      },
      include: { rooms: true },
    }),
  ]);

  const oberoiDouble = oberoi.rooms.find((r) => r.type === RoomType.DOUBLE && r.isAvailable)!;
  const tajSingle    = taj.rooms.find((r) => r.type === RoomType.SINGLE)!;

  // ── bookings for user1 ────────────────────────────────────────────────────
  await Promise.all([
    // 1. AI-202 DEL→BOM | 2 pax | CONFIRMED + PAID | upcoming
    prisma.booking.create({
      data: {
        userId: user1.id,
        type: BookingType.FLIGHT,
        flightId: flights[0].id,
        passengers: 2,
        totalPrice: flights[0].price * 2,
        status: BookingStatus.CONFIRMED,
        paymentStatus: PaymentStatus.PAID,
      },
    }),
    // 2. UK-820 BLR→DEL | 1 pax | CANCELLED + REFUNDED | past
    prisma.booking.create({
      data: {
        userId: user1.id,
        type: BookingType.FLIGHT,
        flightId: flights[3].id,
        passengers: 1,
        totalPrice: flights[3].price,
        status: BookingStatus.CANCELLED,
        paymentStatus: PaymentStatus.REFUNDED,
      },
    }),
    // 3. Oberoi Delhi | double | 3 nights | CONFIRMED + PAID | upcoming
    prisma.booking.create({
      data: {
        userId: user1.id,
        type: BookingType.HOTEL,
        hotelId: oberoi.id,
        roomId: oberoiDouble.id,
        checkIn: at(14, 14, 0),
        checkOut: at(17, 11, 0),
        passengers: 2,
        totalPrice: oberoi.pricePerNight * 3,
        status: BookingStatus.CONFIRMED,
        paymentStatus: PaymentStatus.PAID,
      },
    }),
    // 4. Taj Mumbai | single | 2 nights | CANCELLED | past
    prisma.booking.create({
      data: {
        userId: user1.id,
        type: BookingType.HOTEL,
        hotelId: taj.id,
        roomId: tajSingle.id,
        checkIn: at(-20, 14, 0),
        checkOut: at(-18, 11, 0),
        passengers: 1,
        totalPrice: tajSingle.price * 2,
        status: BookingStatus.CANCELLED,
        paymentStatus: PaymentStatus.UNPAID,
      },
    }),
  ]);

  // suppress unused-variable warnings
  void [leela, trident, itcGrand, radisson, hyattHyd, mariottCcu];

  console.log("✅ Seeded: 2 users, 15 flights, 8 hotels (28 rooms), 4 bookings");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
