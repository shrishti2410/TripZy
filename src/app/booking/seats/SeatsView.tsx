"use client";

import { BookingProgress } from "@/components/booking/BookingProgress";
import { Button } from "@/components/ui/Button";
import { formatInr } from "@/lib/flights";
import { cn } from "@/lib/utils";
import { useBookingStore } from "@/stores/bookingStore";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import * as React from "react";

const ROWS = 30;
const COLS = ["A", "B", "C", "D", "E", "F"] as const;
type Col = (typeof COLS)[number];

// Rows with extra features
const EXIT_ROWS = new Set([12, 13]);     // extra legroom +₹500
const FRONT_ROWS = new Set([1, 2, 3, 4, 5]); // front +₹300

// Deterministically mark ~35% of seats as occupied (never changes)
function isOccupied(row: number, col: Col): boolean {
  const hash = (row * 31 + col.charCodeAt(0) * 17) % 100;
  return hash < 35;
}

function seatPrice(row: number): number {
  if (EXIT_ROWS.has(row)) return 500;
  if (FRONT_ROWS.has(row)) return 300;
  return 0;
}

function seatType(row: number): "extra-legroom" | "front" | "standard" {
  if (EXIT_ROWS.has(row)) return "extra-legroom";
  if (FRONT_ROWS.has(row)) return "front";
  return "standard";
}

type SeatState = "occupied" | "extra-legroom" | "front" | "standard" | "selected";

function getSeatState(row: number, col: Col, selectedSeat: string | null): SeatState {
  const seatId = `${row}${col}`;
  if (selectedSeat === seatId) return "selected";
  if (isOccupied(row, col)) return "occupied";
  return seatType(row);
}

const STATE_STYLES: Record<SeatState, string> = {
  occupied: "bg-red-100 border-red-200 text-red-400 cursor-not-allowed",
  "extra-legroom": "bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100 cursor-pointer",
  front: "bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100 cursor-pointer",
  standard: "bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100 cursor-pointer",
  selected: "bg-[#C4622D] border-[#A8521F] text-white cursor-pointer",
};

function SeatButton({
  row,
  col,
  state,
  onClick,
}: {
  row: number;
  col: Col;
  state: SeatState;
  onClick: () => void;
}) {
  return (
    <button
      disabled={state === "occupied"}
      onClick={onClick}
      title={state === "occupied" ? "Occupied" : `${row}${col}`}
      className={cn(
        "h-8 w-8 rounded-t-lg border-2 text-[10px] font-bold transition-all",
        STATE_STYLES[state],
      )}
    >
      {state !== "occupied" ? col : "×"}
    </button>
  );
}

export function SeatsView() {
  const router = useRouter();
  const { selectedFlight, fareType, passengers, selectedSeat, setSeat } = useBookingStore();

  if (!selectedFlight || !fareType) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <p className="text-lg font-semibold text-[#1C1917]">Session expired</p>
        <button
          onClick={() => router.push("/flights")}
          className="mt-4 rounded-lg bg-[#C4622D] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Restart
        </button>
      </div>
    );
  }

  const currentPrice = selectedSeat
    ? seatPrice(parseInt(selectedSeat.slice(0, -1), 10))
    : 0;

  function handleSeatClick(row: number, col: Col) {
    const seatId = `${row}${col}`;
    if (selectedSeat === seatId) {
      setSeat(null, 0);
    } else {
      setSeat(seatId, seatPrice(row));
    }
  }

  function handleContinue() {
    router.push("/booking/addons");
  }

  return (
    <div className="min-h-[60vh] bg-[#FAF8F5] py-8">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <BookingProgress current="seats" />

        <button
          onClick={() => router.back()}
          className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-[#78716C] hover:text-[#1C1917]"
        >
          <ArrowLeft className="size-4" />
          Back
        </button>

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Seat map */}
          <div className="flex-1">
            <h1 className="mb-4 text-xl font-bold text-[#1C1917]">Choose your seat</h1>

            {/* Legend */}
            <div className="mb-4 flex flex-wrap gap-3 text-xs">
              {[
                { color: "bg-emerald-50 border-emerald-200", label: "Standard · Free" },
                { color: "bg-blue-50 border-blue-200", label: "Extra legroom · +₹500" },
                { color: "bg-amber-50 border-amber-200", label: "Front rows · +₹300" },
                { color: "bg-red-100 border-red-200", label: "Occupied" },
                { color: "bg-[#C4622D] border-[#A8521F]", label: "Your seat" },
              ].map(({ color, label }) => (
                <div key={label} className="flex items-center gap-1.5">
                  <div className={cn("h-5 w-5 rounded border-2", color)} />
                  <span className="text-[#78716C]">{label}</span>
                </div>
              ))}
            </div>

            {/* Column labels */}
            <div className="mb-1 flex items-center gap-1 pl-10">
              {COLS.map((col, i) => (
                <React.Fragment key={col}>
                  {i === 3 && <div className="w-5" />}
                  <div className="flex h-6 w-8 items-center justify-center text-[10px] font-semibold text-[#78716C]">
                    {col}
                  </div>
                </React.Fragment>
              ))}
            </div>

            {/* Row labels above: Window/Aisle */}
            <div className="mb-2 flex items-center gap-1 pl-10">
              <div className="w-8 text-center text-[9px] text-[#78716C]">W</div>
              <div className="w-8 text-center text-[9px] text-[#78716C]"></div>
              <div className="w-8 text-center text-[9px] text-[#78716C]">A</div>
              <div className="w-5" />
              <div className="w-8 text-center text-[9px] text-[#78716C]">A</div>
              <div className="w-8 text-center text-[9px] text-[#78716C]"></div>
              <div className="w-8 text-center text-[9px] text-[#78716C]">W</div>
            </div>

            <div className="space-y-1 max-h-[520px] overflow-y-auto pr-1">
              {Array.from({ length: ROWS }, (_, i) => i + 1).map((row) => (
                <div key={row} className="flex items-center gap-1">
                  {/* Row number */}
                  <div className="w-8 shrink-0 text-right text-[11px] text-[#78716C] tabular-nums">
                    {row}
                  </div>

                  {/* Left 3 seats */}
                  {(["A", "B", "C"] as Col[]).map((col) => (
                    <SeatButton
                      key={col}
                      row={row}
                      col={col}
                      state={getSeatState(row, col, selectedSeat)}
                      onClick={() => handleSeatClick(row, col)}
                    />
                  ))}

                  {/* Aisle */}
                  <div className="w-5 shrink-0" />

                  {/* Right 3 seats */}
                  {(["D", "E", "F"] as Col[]).map((col) => (
                    <SeatButton
                      key={col}
                      row={row}
                      col={col}
                      state={getSeatState(row, col, selectedSeat)}
                      onClick={() => handleSeatClick(row, col)}
                    />
                  ))}

                  {/* Exit row label */}
                  {EXIT_ROWS.has(row) && (
                    <span className="ml-2 text-[9px] font-bold uppercase text-blue-600">
                      EXIT
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Summary sidebar */}
          <div className="lg:w-72 shrink-0">
            <div className="rounded-2xl border border-[#EDE9E3] bg-white p-5 sticky top-24">
              <h2 className="mb-3 text-sm font-semibold text-[#1C1917]">Selection summary</h2>

              {passengers.length > 0 && (
                <p className="mb-3 text-xs text-[#78716C]">
                  Booking for {passengers.length} passenger{passengers.length !== 1 ? "s" : ""}
                </p>
              )}

              {selectedSeat ? (
                <div className="rounded-xl border border-[#C4622D]/30 bg-[#FEF3EE] p-3 mb-4">
                  <p className="text-xs text-[#78716C]">Selected seat</p>
                  <p className="text-2xl font-bold text-[#C4622D]">{selectedSeat}</p>
                  <p className="text-xs text-[#78716C] mt-0.5">
                    {seatType(parseInt(selectedSeat.slice(0, -1), 10)) === "extra-legroom"
                      ? "Extra legroom row"
                      : seatType(parseInt(selectedSeat.slice(0, -1), 10)) === "front"
                      ? "Front row"
                      : "Standard"}
                  </p>
                  {currentPrice > 0 && (
                    <p className="text-sm font-bold text-[#C4622D] mt-1">
                      +{formatInr(currentPrice)}
                    </p>
                  )}
                  {currentPrice === 0 && (
                    <p className="text-sm font-bold text-emerald-600 mt-1">Free</p>
                  )}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-[#D6D0C8] p-3 mb-4 text-center">
                  <p className="text-sm text-[#78716C]">No seat selected</p>
                  <p className="text-xs text-[#78716C] mt-0.5">Click a seat on the map</p>
                </div>
              )}

              <Button
                variant="primary"
                size="md"
                className="w-full bg-[#C4622D] hover:bg-[#A8521F]"
                onClick={handleContinue}
              >
                {selectedSeat ? "Continue with this seat" : "Skip seat selection"}
                <ArrowRight className="size-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
