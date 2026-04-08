"use client";

import { buttonVariants } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import {
  ChevronDown,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Plane,
  Settings,
  UserRound,
  X,
} from "lucide-react";
import { signOut, useSession } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import * as React from "react";

const navLinks = [
  { href: "/flights", label: "Flights" },
  { href: "/hotels", label: "Hotels" },
  { href: "/bookings", label: "My Bookings" },
  { href: "/wishlist", label: "Saved" },
];

export function Navbar() {
  const { data: session, status } = useSession();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [userMenuOpen, setUserMenuOpen] = React.useState(false);
  const userMenuRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  React.useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const isLoggedIn = status === "authenticated" && session?.user;

  return (
    <header className="sticky top-0 z-50 border-b border-[#EDE9E3] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.06)]">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link href="/" className="flex shrink-0 items-center gap-2 text-[#1C1917]">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 shadow-sm">
            <Plane className="size-5 text-white" aria-hidden />
          </span>
          <span className="text-lg font-bold tracking-tight">
            Trip<span className="text-brand-600">Zy</span>
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden flex-1 justify-center md:flex">
          <ul className="flex items-center gap-1">
            {navLinks.map((link) => {
              const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={cn(
                      "flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium transition-colors",
                      active
                        ? "bg-brand-50 text-brand-600 font-semibold"
                        : "text-[#78716C] hover:bg-stone-50 hover:text-[#1C1917]",
                    )}
                  >
                    {link.href === "/wishlist" && (
                      <Heart className={cn("size-3.5", active ? "fill-brand-600 text-brand-600" : "text-[#78716C]")} aria-hidden />
                    )}
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Right side */}
        <div className="flex items-center gap-2 sm:gap-3">
          {status === "loading" ? (
            <div className="h-9 w-24 animate-pulse rounded-lg bg-stone-100" aria-hidden />
          ) : isLoggedIn ? (
            <div className="relative" ref={userMenuRef}>
              <button
                type="button"
                onClick={() => setUserMenuOpen((o) => !o)}
                className="flex items-center gap-2 rounded-lg border border-[#EDE9E3] bg-stone-50 py-1.5 pl-1.5 pr-2.5 text-left text-sm text-[#1C1917] transition hover:bg-stone-100"
                aria-expanded={userMenuOpen}
                aria-haspopup="menu"
              >
                <span className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-full bg-brand-600 text-white">
                  {session.user?.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={session.user.image} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <UserRound className="size-4" />
                  )}
                </span>
                <span className="hidden max-w-[120px] truncate sm:inline font-medium">
                  {session.user?.name ?? session.user?.email?.split("@")[0] ?? "Account"}
                </span>
                <ChevronDown
                  className={cn("size-4 text-[#78716C] transition", userMenuOpen && "rotate-180")}
                  aria-hidden
                />
              </button>
              {userMenuOpen ? (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-52 origin-top-right rounded-xl border border-[#EDE9E3] bg-white py-1 shadow-[0_4px_16px_rgba(0,0,0,0.08)]"
                >
                  <Link
                    href="/dashboard"
                    role="menuitem"
                    className="flex items-center gap-2 px-4 py-2.5 text-sm text-[#1C1917] hover:bg-stone-50"
                    onClick={() => setUserMenuOpen(false)}
                  >
                    <LayoutDashboard className="size-4 text-[#78716C]" />
                    Dashboard
                  </Link>
                  <Link
                    href="/account"
                    role="menuitem"
                    className="flex items-center gap-2 px-4 py-2.5 text-sm text-[#1C1917] hover:bg-stone-50"
                    onClick={() => setUserMenuOpen(false)}
                  >
                    <Settings className="size-4 text-[#78716C]" />
                    Account Settings
                  </Link>
                  <button
                    type="button"
                    role="menuitem"
                    className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-red-600 hover:bg-stone-50"
                    onClick={() => {
                      setUserMenuOpen(false);
                      void signOut({ callbackUrl: "/" });
                    }}
                  >
                    <LogOut className="size-4" />
                    Logout
                  </button>
                </div>
              ) : null}
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className={cn(
                  buttonVariants({ variant: "ghost", size: "sm" }),
                  "hidden text-[#78716C] sm:inline-flex",
                )}
              >
                Login
              </Link>
              <Link href="/register" className={cn(buttonVariants({ variant: "primary", size: "sm" }))}>
                Register
              </Link>
            </>
          )}

          <button
            type="button"
            className="inline-flex rounded-lg p-2 text-[#78716C] hover:bg-stone-100 md:hidden"
            onClick={() => setMobileOpen((o) => !o)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
          >
            {mobileOpen ? <X className="size-6" /> : <Menu className="size-6" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen ? (
        <div className="border-t border-[#EDE9E3] bg-white px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-1">
            {navLinks.map((link) => {
              const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium",
                    active ? "bg-brand-50 text-brand-600" : "text-[#78716C] hover:bg-stone-50",
                  )}
                >
                  {link.href === "/wishlist" && (
                    <Heart className={cn("size-3.5", active ? "fill-brand-600 text-brand-600" : "text-[#78716C]")} aria-hidden />
                  )}
                  {link.label}
                </Link>
              );
            })}
            {!isLoggedIn ? (
              <Link
                href="/login"
                className="mt-2 rounded-lg border border-[#EDE9E3] px-3 py-2.5 text-center text-sm font-medium text-[#78716C]"
              >
                Login / Register
              </Link>
            ) : null}
          </nav>
        </div>
      ) : null}
    </header>
  );
}
