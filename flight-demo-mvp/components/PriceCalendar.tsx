"use client";

import { formatPrice } from "@/lib/utils";

export interface PriceCalendarEntry {
  date: string;
  minPrice: number | null;
  flights: number;
}

interface PriceCalendarProps {
  entries: PriceCalendarEntry[];
  selectedDate: string;
  onSelectDate: (date: string) => void;
}

export default function PriceCalendar({ entries, selectedDate, onSelectDate }: PriceCalendarProps) {
  const validPrices = entries
    .map((e) => e.minPrice)
    .filter((p): p is number => p !== null);
  const min = validPrices.length ? Math.min(...validPrices) : 0;
  const max = validPrices.length ? Math.max(...validPrices) : 1;

  const cheapestDate = entries.find((e) => e.minPrice === min)?.date;

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">Cheapest dates</h3>
          <p className="text-xs text-slate-500">Click a day to see those flights</p>
        </div>
        {cheapestDate && (
          <div className="text-right">
            <div className="text-xs text-slate-500">Cheapest</div>
            <div className="text-sm font-bold text-emerald-700">
              {formatPrice(min)}
            </div>
          </div>
        )}
      </div>

      <div className="flex gap-2 overflow-x-auto">
        {entries.map((entry) => {
          const date = new Date(entry.date + "T00:00:00Z");
          const day = date.toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" });
          const dayNum = date.getUTCDate();
          const month = date.toLocaleDateString("en-US", { month: "short", timeZone: "UTC" });
          const isSelected = entry.date === selectedDate;
          const isCheapest = entry.minPrice === min && entry.minPrice !== null;

          // Bar height: 30% (cheapest) → 100% (most expensive)
          const heightPct =
            entry.minPrice === null
              ? 10
              : max === min
              ? 60
              : 30 + ((entry.minPrice - min) / (max - min)) * 70;

          return (
            <button
              key={entry.date}
              type="button"
              onClick={() => onSelectDate(entry.date)}
              className={`flex-1 min-w-[80px] rounded-lg p-2 text-center transition-all border-2 ${
                isSelected
                  ? "border-emerald-600 bg-emerald-50"
                  : "border-transparent hover:border-emerald-200 hover:bg-slate-50"
              }`}
            >
              <div className="text-[10px] text-slate-500 uppercase">{day}</div>
              <div className="text-lg font-semibold text-slate-900">
                {dayNum} {month}
              </div>
              <div className="h-12 flex items-end justify-center mt-1">
                <div
                  className={`w-full rounded-t ${
                    isCheapest
                      ? "bg-emerald-500"
                      : isSelected
                      ? "bg-emerald-400"
                      : "bg-slate-300"
                  }`}
                  style={{ height: `${heightPct}%` }}
                  title={
                    entry.minPrice !== null ? formatPrice(entry.minPrice) : "No flights"
                  }
                />
              </div>
              <div
                className={`text-xs mt-1 font-semibold ${
                  isCheapest
                    ? "text-emerald-700"
                    : isSelected
                    ? "text-emerald-600"
                    : "text-slate-700"
                }`}
              >
                {entry.minPrice !== null ? formatPrice(entry.minPrice) : "—"}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
