"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { Star, MapPin, ArrowLeft, CheckCircle2, Wifi, Dumbbell, UtensilsCrossed, Waves, Car, Coffee, Tv, ShieldCheck, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { useHotelReviews, useSubmitReview } from "@/hooks/useHotelReviews";

const AMENITY_ICONS: Record<string, React.ReactNode> = {
  "WiFi":               <Wifi className="size-4" />,
  "Free WiFi":          <Wifi className="size-4" />,
  "Pool":               <Waves className="size-4" />,
  "Gym":                <Dumbbell className="size-4" />,
  "Fitness Centre":     <Dumbbell className="size-4" />,
  "Restaurant":         <UtensilsCrossed className="size-4" />,
  "Multiple Restaurants": <UtensilsCrossed className="size-4" />,
  "Parking":            <Car className="size-4" />,
  "Breakfast":          <Coffee className="size-4" />,
  "Room Service":       <Tv className="size-4" />,
};

const formatINR = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

function ratingColor(r: number) {
  if (r >= 4.5) return "bg-emerald-600";
  if (r >= 4.0) return "bg-emerald-500";
  if (r >= 3.5) return "bg-amber-500";
  return "bg-brand-600";
}

type PolicyTab = "overview" | "amenities" | "policies" | "reviews";

export default function HotelDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const sp = useSearchParams();
  const { data: session } = useSession();

  const [hotel, setHotel] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState<PolicyTab>("overview");

  const today = new Date().toISOString().split("T")[0];
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split("T")[0];

  const [checkIn, setCheckIn] = useState(sp.get("checkIn") || today);
  const [checkOut, setCheckOut] = useState(sp.get("checkOut") || tomorrow);
  const [rooms, setRooms] = useState(Number(sp.get("rooms") || 1));

  const { data: reviewsData, isLoading: reviewsLoading } = useHotelReviews(id);
  const submitReview = useSubmitReview(id);
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewHover, setReviewHover] = useState(0);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [reviewSuccess, setReviewSuccess] = useState(false);

  const nights = Math.max(1, Math.round((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / 86400000));
  const basePrice = hotel ? hotel.pricePerNight * nights * rooms : 0;
  const tax = Math.round(basePrice * 0.12);
  const total = basePrice + tax;

  useEffect(() => {
    fetch(`/api/hotels/${id}`)
      .then((r) => r.json())
      .then((d) => setHotel(d.hotel))
      .catch(() => setError("Hotel not found"))
      .finally(() => setLoading(false));
  }, [id]);

  const handleBook = async () => {
    if (!session) { router.push("/login"); return; }
    setBooking(true);
    setError("");
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "HOTEL", hotelId: id, rooms, checkIn, checkOut }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Booking failed");
      router.push(`/bookings`);
    } catch (e: any) {
      setError(e.message);
      setBooking(false);
    }
  };

  const inputCls = "w-full h-10 rounded-lg border border-[#D6D0C8] bg-white px-3 text-sm text-[#1C1917] focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20";

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] pt-8 px-4">
        <div className="max-w-5xl mx-auto space-y-4">
          <div className="h-64 bg-stone-100 rounded-2xl animate-pulse" />
          <div className="h-48 bg-stone-100 rounded-2xl animate-pulse" />
        </div>
      </div>
    );
  }

  if (!hotel) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] pt-24 px-4 text-center">
        <p className="text-red-600 text-lg">Hotel not found.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5] pb-12">
      {/* Hero image placeholder */}
      <div className="h-56 bg-gradient-to-br from-amber-100 to-orange-50 flex items-center justify-center relative">
        <span className="text-7xl">🏨</span>
        <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent" />
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 -mt-6">
        {/* Hotel name card */}
        <div className="bg-white rounded-2xl border border-[#EDE9E3] shadow-[0_1px_3px_rgba(0,0,0,0.06)] p-5 mb-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <button
                onClick={() => router.back()}
                className="flex items-center gap-1.5 text-sm text-[#78716C] hover:text-[#1C1917] mb-2 transition-colors"
              >
                <ArrowLeft className="size-4" /> Back to results
              </button>
              <h1 className="text-2xl font-bold text-[#1C1917]">{hotel.name}</h1>
              <div className="flex items-center gap-1.5 text-[#78716C] text-sm mt-1">
                <MapPin className="size-3.5 shrink-0" />
                {hotel.address}, {hotel.city}, {hotel.country}
              </div>
              {/* Star row */}
              <div className="flex items-center gap-1 mt-2">
                {[1,2,3,4,5].map(s => (
                  <Star key={s} className={cn("size-4", s <= Math.floor(hotel.rating) ? "text-amber-400 fill-amber-400" : "text-stone-200")} />
                ))}
                <span className="text-sm text-[#78716C] ml-1">{hotel.rating} / 5</span>
              </div>
            </div>
            <div className="text-center shrink-0">
              <span className={cn("rounded-xl px-3 py-1.5 text-lg font-bold text-white block", ratingColor(hotel.rating))}>
                {hotel.rating.toFixed(1)}
              </span>
              <p className="text-xs text-[#78716C] mt-1">{hotel.availableRooms} rooms left</p>
            </div>
          </div>
        </div>

        {/* Tab nav — underline style */}
        <div className="flex border-b border-[#EDE9E3] mb-5 bg-white rounded-t-xl overflow-hidden">
          {([["overview", "Overview"], ["amenities", "Amenities"], ["policies", "Policies"], ["reviews", "Reviews"]] as [PolicyTab, string][]).map(([t, label]) => (
            <button
              key={t}
              onClick={() => setActiveTab(t)}
              className={cn(
                "px-6 py-3 text-sm font-medium transition-colors border-b-2",
                activeTab === t
                  ? "border-brand-600 text-brand-600 bg-white"
                  : "border-transparent text-[#78716C] hover:text-[#1C1917] bg-white",
              )}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Left panel */}
          <div className="lg:col-span-2 space-y-5">
            {/* Overview tab */}
            {activeTab === "overview" && (
              <div className="bg-white rounded-2xl border border-[#EDE9E3] p-5 shadow-[0_1px_3px_rgba(0,0,0,0.06)]">
                <h2 className="text-base font-semibold text-[#1C1917] mb-4">Room Options</h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-[#EDE9E3]">
                        <th className="text-left py-2.5 px-3 text-xs font-semibold uppercase text-[#78716C] bg-[#FAF8F5]">Room Type</th>
                        <th className="text-left py-2.5 px-3 text-xs font-semibold uppercase text-[#78716C] bg-[#FAF8F5]">Room Options</th>
                        <th className="text-right py-2.5 px-3 text-xs font-semibold uppercase text-[#78716C] bg-[#FAF8F5]">Price / Night</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EDE9E3]">
                      {hotel.rooms?.length > 0 ? hotel.rooms.map((room: any) => (
                        <tr key={room.id} className={cn(!room.isAvailable && "opacity-50")}>
                          <td className="py-3 px-3">
                            <p className="font-semibold text-[#1C1917]">{room.type} Room</p>
                            <p className="text-xs text-[#78716C]">Room {room.roomNumber}</p>
                          </td>
                          <td className="py-3 px-3">
                            <div className="flex flex-col gap-1">
                              <span className="inline-flex items-center gap-1 text-xs text-[#78716C]">
                                <CheckCircle2 className="size-3 text-emerald-500" />
                                Free cancellation
                              </span>
                              <span className="inline-flex items-center gap-1 text-xs text-[#78716C]">
                                <CheckCircle2 className="size-3 text-emerald-500" />
                                Breakfast included
                              </span>
                            </div>
                          </td>
                          <td className="py-3 px-3 text-right">
                            <p className="font-bold text-[#1C1917]">{formatINR(room.price)}</p>
                            <p className="text-xs text-[#78716C]">+ taxes</p>
                            {room.isAvailable ? (
                              <span className="inline-block mt-1 rounded-md bg-[#D1FAE5] px-2 py-0.5 text-[10px] font-semibold text-[#065F46]">
                                Available
                              </span>
                            ) : (
                              <span className="inline-block mt-1 rounded-md bg-stone-100 px-2 py-0.5 text-[10px] font-semibold text-[#78716C]">
                                Booked
                              </span>
                            )}
                          </td>
                        </tr>
                      )) : (
                        <tr>
                          <td colSpan={3} className="py-6 text-center text-[#78716C] text-sm">
                            Room details available after booking.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Amenities tab */}
            {activeTab === "amenities" && (
              <div className="bg-white rounded-2xl border border-[#EDE9E3] p-5 shadow-[0_1px_3px_rgba(0,0,0,0.06)]">
                <h2 className="text-base font-semibold text-[#1C1917] mb-4">Amenities</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {hotel.amenities.map((a: string) => (
                    <div key={a} className="flex items-center gap-2.5 rounded-lg border border-[#EDE9E3] bg-[#FAF8F5] p-3">
                      <span className="text-brand-600 shrink-0">
                        {AMENITY_ICONS[a] || <CheckCircle2 className="size-4" />}
                      </span>
                      <span className="text-sm font-medium text-[#1C1917]">{a}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Policies tab */}
            {activeTab === "policies" && (
              <div className="bg-white rounded-2xl border border-[#EDE9E3] p-5 shadow-[0_1px_3px_rgba(0,0,0,0.06)] space-y-4">
                <h2 className="text-base font-semibold text-[#1C1917]">Property Policies</h2>
                <PolicyRow icon={<ShieldCheck className="size-4 text-emerald-600" />} title="Free Cancellation">
                  Cancel for free up to 24 hours before check-in. Cancellations within 24 hours may incur one night's charge.
                </PolicyRow>
                <PolicyRow icon={<CheckCircle2 className="size-4 text-brand-600" />} title="Check-in / Check-out">
                  Check-in from 2:00 PM · Check-out by 12:00 PM. Early check-in subject to availability.
                </PolicyRow>
                <PolicyRow icon={<CheckCircle2 className="size-4 text-brand-600" />} title="Pets">
                  Pets not allowed on the property.
                </PolicyRow>
                <PolicyRow icon={<CheckCircle2 className="size-4 text-brand-600" />} title="Smoking">
                  Smoking is not permitted inside rooms. Designated outdoor areas available.
                </PolicyRow>
                <PolicyRow icon={<CheckCircle2 className="size-4 text-brand-600" />} title="Payment">
                  Accepted: Visa, Mastercard, UPI, Net Banking. Full payment due at check-in.
                </PolicyRow>
              </div>
            )}
            {/* Reviews tab */}
            {activeTab === "reviews" && (
              <div className="space-y-5">
                {/* Write a review */}
                <div className="bg-white rounded-2xl border border-[#EDE9E3] p-5 shadow-[0_1px_3px_rgba(0,0,0,0.06)]">
                  <h2 className="mb-4 text-base font-semibold text-[#1C1917]">Write a Review</h2>
                  {!session ? (
                    <p className="text-sm text-[#78716C]">
                      <a href="/login" className="font-semibold text-brand-600 hover:underline">Sign in</a> to leave a review.
                    </p>
                  ) : reviewSuccess ? (
                    <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
                      Your review has been submitted. Thank you!
                    </p>
                  ) : (
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        setReviewError(null);
                        if (reviewRating === 0) { setReviewError("Please select a star rating."); return; }
                        try {
                          await submitReview.mutateAsync({ rating: reviewRating, comment: reviewComment });
                          setReviewSuccess(true);
                          setReviewRating(0);
                          setReviewComment("");
                        } catch (err) {
                          setReviewError(err instanceof Error ? err.message : "Failed to submit review");
                        }
                      }}
                      className="space-y-4"
                    >
                      {/* Star picker */}
                      <div>
                        <p className="mb-2 text-sm font-medium text-[#1C1917]">Your rating</p>
                        <div className="flex gap-1">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <button
                              key={s}
                              type="button"
                              onMouseEnter={() => setReviewHover(s)}
                              onMouseLeave={() => setReviewHover(0)}
                              onClick={() => setReviewRating(s)}
                              className="transition-transform hover:scale-110"
                              aria-label={`Rate ${s} star${s > 1 ? "s" : ""}`}
                            >
                              <Star
                                className={cn(
                                  "size-7",
                                  (reviewHover || reviewRating) >= s
                                    ? "fill-amber-400 text-amber-400"
                                    : "text-stone-200",
                                )}
                              />
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Comment */}
                      <div>
                        <label htmlFor="reviewComment" className="mb-1.5 block text-sm font-medium text-[#1C1917]">
                          Your review
                        </label>
                        <textarea
                          id="reviewComment"
                          rows={4}
                          value={reviewComment}
                          onChange={(e) => setReviewComment(e.target.value)}
                          placeholder="Share your experience — what did you love or what could be improved?"
                          className="w-full resize-none rounded-lg border border-[#D6D0C8] bg-white px-3 py-2.5 text-sm text-[#1C1917] placeholder:text-[#78716C] focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20"
                        />
                      </div>

                      {reviewError && (
                        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                          {reviewError}
                        </p>
                      )}

                      <Button
                        variant="primary"
                        type="submit"
                        loading={submitReview.isPending}
                        className="flex items-center gap-2"
                      >
                        <MessageSquare className="size-4" aria-hidden />
                        Submit Review
                      </Button>
                    </form>
                  )}
                </div>

                {/* Reviews list */}
                <div className="bg-white rounded-2xl border border-[#EDE9E3] p-5 shadow-[0_1px_3px_rgba(0,0,0,0.06)]">
                  <h2 className="mb-4 text-base font-semibold text-[#1C1917]">
                    Guest Reviews
                    {reviewsData && reviewsData.reviews.length > 0 && (
                      <span className="ml-2 text-sm font-normal text-[#78716C]">({reviewsData.reviews.length})</span>
                    )}
                  </h2>

                  {reviewsLoading && (
                    <p className="text-sm text-[#78716C]">Loading reviews…</p>
                  )}

                  {!reviewsLoading && (!reviewsData || reviewsData.reviews.length === 0) && (
                    <p className="text-sm text-[#78716C]">No reviews yet. Be the first to share your experience!</p>
                  )}

                  <ul className="divide-y divide-[#EDE9E3]">
                    {reviewsData?.reviews.map((r) => (
                      <li key={r.id} className="py-4 first:pt-0 last:pb-0">
                        <div className="flex items-center justify-between gap-3 mb-2">
                          <div className="flex items-center gap-2">
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white shrink-0">
                              {r.userName.charAt(0).toUpperCase()}
                            </div>
                            <span className="text-sm font-semibold text-[#1C1917]">{r.userName}</span>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            {[1, 2, 3, 4, 5].map((s) => (
                              <Star
                                key={s}
                                className={cn(
                                  "size-3.5",
                                  s <= r.rating ? "fill-amber-400 text-amber-400" : "text-stone-200",
                                )}
                              />
                            ))}
                          </div>
                        </div>
                        <p className="text-sm text-[#78716C] leading-relaxed">{r.comment}</p>
                        <p className="mt-1.5 text-xs text-[#78716C] opacity-70">
                          {new Date(r.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>

          {/* Booking panel */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl border border-[#EDE9E3] p-5 shadow-[0_1px_3px_rgba(0,0,0,0.06)] sticky top-24">
              <h3 className="font-bold text-[#1C1917] mb-4 text-base">Book Your Stay</h3>

              <div className="space-y-3 mb-4">
                <div>
                  <label className="block text-xs font-medium text-[#78716C] mb-1">Check-in</label>
                  <input type="date" value={checkIn} min={today} onChange={(e) => setCheckIn(e.target.value)} className={inputCls} />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#78716C] mb-1">Check-out</label>
                  <input type="date" value={checkOut} min={checkIn} onChange={(e) => setCheckOut(e.target.value)} className={inputCls} />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#78716C] mb-1">Rooms</label>
                  <input type="number" value={rooms} min={1} max={hotel.availableRooms} onChange={(e) => setRooms(Number(e.target.value))} className={inputCls} />
                </div>
              </div>

              {/* Price breakdown */}
              <div className="border-t border-[#EDE9E3] pt-4 mb-4 space-y-2 text-sm">
                <div className="flex justify-between text-[#78716C]">
                  <span>{formatINR(hotel.pricePerNight)} × {nights} night{nights !== 1 ? "s" : ""} × {rooms} room{rooms > 1 ? "s" : ""}</span>
                  <span className="font-medium text-[#1C1917]">{formatINR(basePrice)}</span>
                </div>
                <div className="flex justify-between text-[#78716C]">
                  <span>Taxes & fees (12% GST)</span>
                  <span className="font-medium text-[#1C1917]">{formatINR(tax)}</span>
                </div>
                <div className="flex justify-between font-bold text-base border-t border-[#EDE9E3] pt-3 mt-2">
                  <span className="text-[#1C1917]">Total</span>
                  <span className="text-brand-600">{formatINR(total)}</span>
                </div>
              </div>

              {error && (
                <p className="text-red-600 text-sm mb-3 rounded-lg bg-red-50 px-3 py-2 border border-red-200">
                  {error}
                </p>
              )}
              {!session && (
                <p className="text-amber-700 text-xs mb-3 rounded-lg bg-amber-50 px-3 py-2 border border-amber-200">
                  Sign in to complete your booking
                </p>
              )}

              <Button variant="primary" className="w-full" loading={booking} onClick={handleBook}>
                {session ? "Book Now" : "Sign in to Book"}
              </Button>

              <p className="text-center text-xs text-[#78716C] mt-3">
                Free cancellation · Instant confirmation
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function PolicyRow({ icon, title, children }: { icon: React.ReactNode; title: string; children: string }) {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-[#EDE9E3] bg-[#FAF8F5] p-3">
      <span className="shrink-0 mt-0.5">{icon}</span>
      <div>
        <p className="text-sm font-semibold text-[#1C1917]">{title}</p>
        <p className="text-xs text-[#78716C] mt-0.5">{children}</p>
      </div>
    </div>
  );
}
