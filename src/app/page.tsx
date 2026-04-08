import { HeroSearch } from "@/components/home/HeroSearch";
import { CalendarCheck, HeadphonesIcon, Tag } from "lucide-react";

export default function Home() {
  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#FAF8F5] px-4 pt-14 pb-0 border-b border-[#EDE9E3]">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(196,98,45,0.06)_0%,transparent_65%)]"
        />
        <div className="relative mx-auto max-w-4xl">
          <div className="text-center mb-8">
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-brand-600">
              Flights &amp; Hotels
            </p>
            <h1 className="text-3xl font-bold leading-tight tracking-tight text-[#1C1917] sm:text-4xl md:text-5xl">
              Travel the world,<br className="hidden sm:block" /> your way
            </h1>
            <p className="mt-4 text-[#78716C] text-base sm:text-lg max-w-lg mx-auto">
              Compare the best fares across airlines and hotels — all in one place.
            </p>
          </div>

          {/* Inline search widget */}
          <HeroSearch />
        </div>
      </section>

      {/* Feature cards */}
      <section className="bg-white px-4 py-16 border-b border-[#EDE9E3]">
        <div className="mx-auto max-w-5xl">
          <h2 className="mb-10 text-center text-2xl font-semibold text-[#1C1917]">
            Why TripZy?
          </h2>
          <div className="grid gap-6 sm:grid-cols-3">
            <FeatureCard
              icon={<Tag className="size-5 text-brand-600" />}
              title="Best Prices"
              description="We search across airlines and hotels to surface the lowest fares — no hidden fees, no surprises at checkout."
            />
            <FeatureCard
              icon={<CalendarCheck className="size-5 text-brand-600" />}
              title="Easy Booking"
              description="Book flights and hotels in just a few taps. Manage everything from a single dashboard with instant confirmation."
            />
            <FeatureCard
              icon={<HeadphonesIcon className="size-5 text-brand-600" />}
              title="24/7 Support"
              description="Plans change. Our support team is available around the clock to help you rebook, cancel, or adjust your trip."
            />
          </div>
        </div>
      </section>

      {/* Popular routes */}
      <section className="bg-[#FAF8F5] px-4 py-16">
        <div className="mx-auto max-w-5xl">
          <h2 className="mb-8 text-2xl font-semibold text-[#1C1917]">Popular Routes</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {POPULAR_ROUTES.map((r) => (
              <a
                key={r.route}
                href={`/flights?origin=${r.from}&destination=${r.to}&date=&passengers=1`}
                className="group flex items-center justify-between rounded-xl border border-[#EDE9E3] bg-white p-4 shadow-[0_1px_3px_rgba(0,0,0,0.06)] transition hover:border-brand-300 hover:shadow-md"
              >
                <div>
                  <p className="font-semibold text-[#1C1917] group-hover:text-brand-600">
                    {r.from} → {r.to}
                  </p>
                  <p className="text-xs text-[#78716C] mt-0.5">{r.label}</p>
                </div>
                <span className="text-xs font-semibold text-brand-600 bg-brand-50 px-2 py-1 rounded-lg">
                  from ₹{r.from_price.toLocaleString("en-IN")}
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

const POPULAR_ROUTES = [
  { from: "DEL", to: "BOM", route: "DEL-BOM", label: "Delhi → Mumbai", from_price: 3200 },
  { from: "BOM", to: "BLR", route: "BOM-BLR", label: "Mumbai → Bangalore", from_price: 2800 },
  { from: "DEL", to: "BLR", route: "DEL-BLR", label: "Delhi → Bangalore", from_price: 4100 },
  { from: "BOM", to: "HYD", route: "BOM-HYD", label: "Mumbai → Hyderabad", from_price: 2500 },
  { from: "DEL", to: "CCU", route: "DEL-CCU", label: "Delhi → Kolkata", from_price: 3500 },
  { from: "BLR", to: "MAA", route: "BLR-MAA", label: "Bangalore → Chennai", from_price: 2200 },
  { from: "DEL", to: "HYD", route: "DEL-HYD", label: "Delhi → Hyderabad", from_price: 3800 },
  { from: "BOM", to: "CCU", route: "BOM-CCU", label: "Mumbai → Kolkata", from_price: 4200 },
];

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-[#EDE9E3] bg-[#FAF8F5] p-6 shadow-[0_1px_3px_rgba(0,0,0,0.06)]">
      <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50">
        {icon}
      </div>
      <h3 className="mb-2 text-base font-semibold text-[#1C1917]">{title}</h3>
      <p className="text-sm leading-relaxed text-[#78716C]">{description}</p>
    </div>
  );
}
