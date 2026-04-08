import { Plane } from "lucide-react";
import Link from "next/link";

const footerLinks = [
  { href: "/flights", label: "Flights" },
  { href: "/hotels", label: "Hotels" },
  { href: "/bookings", label: "Bookings" },
  { href: "/login", label: "Account" },
];

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-[#EDE9E3] bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <Link href="/" className="flex items-center gap-2 text-[#1C1917]">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600">
                <Plane className="size-5 text-white" aria-hidden />
              </span>
              <span className="text-lg font-bold tracking-tight">
                Trip<span className="text-brand-600">Zy</span>
              </span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-[#78716C]">
              TripZy helps you book flights and hotels with confidence — smart search, transparent pricing, and support
              when you need it.
            </p>
          </div>
          <nav aria-label="Footer">
            <ul className="flex flex-wrap gap-x-8 gap-y-3">
              {footerLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm font-medium text-[#78716C] transition hover:text-brand-600"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="mt-10 border-t border-[#EDE9E3] pt-8">
          <p className="text-center text-xs text-[#78716C]">
            © {year} TripZy. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
