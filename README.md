# TripZy

A full-stack flight and hotel booking platform built with Next.js 15, Prisma, and the Travlinq GDS API.

## Features

- **Flight search** — one-way and round-trip (same-carrier through fares + mix & match)
- **Hotel search** — city-based search with room selection
- **Complete booking flow** — fare tiers, passenger details, seat selection, add-ons, payment
- **Authentication** — email/password via NextAuth.js with session management
- **Bookings dashboard** — view and cancel past bookings
- **Wishlist** — save flights and hotels for later
- **Responsive UI** — terracotta design system, works on mobile and desktop

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| Database | PostgreSQL (Supabase) |
| ORM | Prisma |
| Auth | NextAuth.js v4 |
| State | Zustand |
| Data fetching | TanStack Query v5 |
| GDS API | Travlinq (flight search) |
| Package manager | pnpm |

## Getting Started

### Prerequisites

- Node.js 20+
- pnpm (`npm install -g pnpm`)
- A PostgreSQL database (Supabase free tier works)
- Travlinq API credentials

### Installation

```bash
git clone https://github.com/shrishti2410/TripZy.git
cd TripZy
pnpm install
```

### Environment Variables

Create a `.env.local` file in the project root with the following variables:

```env
# Database
DATABASE_URL="postgresql://..."

# NextAuth
NEXTAUTH_SECRET="generate-with: openssl rand -base64 32"
NEXTAUTH_URL="http://localhost:3000"

# Travlinq GDS API
TRAVLINQ_BASE_URL="https://api.travlinq.provesio.com"
TRAVLINQ_USERNAME="your-username"
TRAVLINQ_PASSWORD="your-password"
TRAVLINQ_COMPANY_CODE="your-company-code"

# App
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

> **Note:** Never commit `.env` or `.env.local` to version control. They are excluded by `.gitignore`.

### Database Setup

```bash
# Push schema to your database and generate Prisma client
pnpm prisma db push
```

### Run Development Server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project Structure

```
src/
├── app/
│   ├── (auth)/          # Login, register pages
│   ├── (dashboard)/     # Protected dashboard layout
│   ├── api/             # API routes (flights, hotels, bookings, auth)
│   ├── booking/         # Multi-step booking flow
│   │   ├── passengers/  # Step 2: Passenger details
│   │   ├── seats/       # Step 3: Seat map
│   │   ├── addons/      # Step 4: Add-ons
│   │   ├── review/      # Step 5: Review & payment
│   │   └── confirmation/# Step 6: Booking confirmed
│   ├── flights/         # Flight search + fare selection
│   └── hotels/          # Hotel search
├── components/
│   ├── booking/         # BookingProgress stepper
│   ├── flights/         # FlightCard, RoundTripCard, CompactFlightCard
│   ├── hotels/          # HotelCard
│   ├── layout/          # Navbar, Footer
│   ├── payments/        # PaymentStep
│   └── ui/              # Button, Input, Card, Badge, etc.
├── hooks/               # useFlights, useHotels, useBookings
├── lib/                 # Prisma client, auth config, utilities
├── services/
│   └── travlinq/        # Travlinq GDS API integration
├── stores/              # Zustand booking store
└── types/               # Shared TypeScript types
```

## Booking Flow

```
[Search] → [View Fares] → [Passengers] → [Seats] → [Add-ons] → [Review & Pay] → [Confirmation]
```

1. Search for flights on the home page or `/flights`
2. Click **View Fares** on any result
3. Select a fare tier (Value / Flexi / SuperFlexi)
4. Enter passenger details
5. Choose a seat on the visual seat map (or skip)
6. Add optional extras: baggage, meal, insurance, priority boarding
7. Review the full price breakdown, apply a promo code, and pay
8. Download your e-ticket or add the flight to your calendar

### Demo Promo Codes

| Code | Discount |
|---|---|
| `TRIPZY10` | 10% off base fare |
| `FIRST200` | ₹200 off |

## License

MIT
