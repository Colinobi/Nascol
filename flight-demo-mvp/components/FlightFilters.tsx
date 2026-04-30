"use client";

import { useEffect, useMemo, useState } from "react";
import { FlightOffer } from "@/lib/flights/types";

interface FlightFiltersProps {
  flights: FlightOffer[];
  onFiltersChange: (filtered: FlightOffer[]) => void;
}

export default function FlightFilters({ flights, onFiltersChange }: FlightFiltersProps) {
  const airlines = useMemo(
    () =>
      Array.from(
        new Set(
          flights.flatMap((f) =>
            f.itineraries[0].segments.map((s) => s.carrier.iata)
          )
        )
      ).sort(),
    [flights]
  );

  const maxStops = useMemo(
    () =>
      flights.length
        ? Math.max(...flights.map((f) => f.itineraries[0].segments.length - 1))
        : 0,
    [flights]
  );

  const [stopsFilter, setStopsFilter] = useState<string>("");
  const [selectedAirlines, setSelectedAirlines] = useState<Set<string>>(new Set());

  useEffect(() => {
    let result = flights;

    if (stopsFilter !== "") {
      const max = parseInt(stopsFilter);
      result = result.filter((f) => f.itineraries[0].segments.length - 1 <= max);
    }

    if (selectedAirlines.size > 0) {
      result = result.filter((f) =>
        f.itineraries[0].segments.some((s) => selectedAirlines.has(s.carrier.iata))
      );
    }

    onFiltersChange(result);
  }, [stopsFilter, selectedAirlines, flights, onFiltersChange]);

  const toggleAirline = (iata: string) => {
    setSelectedAirlines((prev) => {
      const next = new Set(prev);
      if (next.has(iata)) next.delete(iata);
      else next.add(iata);
      return next;
    });
  };

  const reset = () => {
    setStopsFilter("");
    setSelectedAirlines(new Set());
  };

  const activeCount = (stopsFilter !== "" ? 1 : 0) + (selectedAirlines.size > 0 ? 1 : 0);

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5 sticky top-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-sm uppercase tracking-wide text-slate-700">Filters</h3>
        {activeCount > 0 && (
          <button
            type="button"
            onClick={reset}
            className="text-xs text-emerald-700 hover:text-emerald-900 font-medium"
          >
            Reset ({activeCount})
          </button>
        )}
      </div>

      <div className="space-y-5">
        <div>
          <h4 className="font-semibold text-xs text-slate-700 mb-2 uppercase tracking-wide">Stops</h4>
          <div className="space-y-1">
            <FilterRadio
              checked={stopsFilter === ""}
              label="All"
              onChange={() => setStopsFilter("")}
            />
            {Array.from({ length: maxStops + 1 }, (_, i) => (
              <FilterRadio
                key={i}
                checked={stopsFilter === String(i)}
                label={i === 0 ? "Nonstop" : i === 1 ? "Up to 1 stop" : `Up to ${i} stops`}
                onChange={() => setStopsFilter(String(i))}
              />
            ))}
          </div>
        </div>

        <div>
          <h4 className="font-semibold text-xs text-slate-700 mb-2 uppercase tracking-wide">
            Airlines{selectedAirlines.size > 0 && ` (${selectedAirlines.size})`}
          </h4>
          <div className="space-y-1 max-h-64 overflow-y-auto">
            {airlines.map((airline) => (
              <FilterCheckbox
                key={airline}
                checked={selectedAirlines.has(airline)}
                label={airline}
                onChange={() => toggleAirline(airline)}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function FilterRadio({
  checked,
  label,
  onChange,
}: {
  checked: boolean;
  label: string;
  onChange: () => void;
}) {
  return (
    <label className="flex items-center gap-2 cursor-pointer text-sm py-1 hover:bg-slate-50 rounded px-1">
      <input
        type="radio"
        checked={checked}
        onChange={onChange}
        className="h-3.5 w-3.5 accent-emerald-600"
      />
      <span>{label}</span>
    </label>
  );
}

function FilterCheckbox({
  checked,
  label,
  onChange,
}: {
  checked: boolean;
  label: string;
  onChange: () => void;
}) {
  return (
    <label className="flex items-center gap-2 cursor-pointer text-sm py-1 hover:bg-slate-50 rounded px-1">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="h-3.5 w-3.5 accent-emerald-600 rounded"
      />
      <span className="font-mono">{label}</span>
    </label>
  );
}
