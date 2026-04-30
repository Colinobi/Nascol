"use client";

import { useEffect, useState } from "react";
import { Airport } from "@/lib/flights/types";
import { Check, X } from "lucide-react";

interface NearbyAirportsPickerProps {
  origin: Airport;
  selectedIatas: string[];
  onChange: (selectedIatas: string[]) => void;
  onClose: () => void;
}

export default function NearbyAirportsPicker({
  origin,
  selectedIatas,
  onChange,
  onClose,
}: NearbyAirportsPickerProps) {
  const [nearby, setNearby] = useState<Array<Airport & { distanceKm: number }>>([]);
  const [loading, setLoading] = useState(true);
  const [radius, setRadius] = useState<number>(150);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetch(`/api/airports/nearby?iata=${origin.iata}&radius=${radius}`)
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled) {
          setNearby(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [origin.iata, radius]);

  const toggle = (iata: string) => {
    if (selectedIatas.includes(iata)) {
      onChange(selectedIatas.filter((i) => i !== iata));
    } else {
      onChange([...selectedIatas, iata]);
    }
  };

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-lg">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-sm">
          Nearby airports from {origin.city} ({origin.iata})
        </h3>
        <button
          type="button"
          onClick={onClose}
          className="text-slate-400 hover:text-slate-700"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="mb-3 flex items-center gap-2 text-xs">
        <span className="text-slate-600">Radius:</span>
        {[50, 100, 150, 250, 500].map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => setRadius(r)}
            className={`px-2 py-1 rounded ${
              radius === r
                ? "bg-emerald-600 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            {r} km
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-sm text-slate-500 py-4 text-center">Loading...</div>
      ) : nearby.length === 0 ? (
        <div className="text-sm text-slate-500 py-4 text-center">
          No nearby airports found within {radius} km
        </div>
      ) : (
        <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
          {nearby.map((airport) => {
            const checked = selectedIatas.includes(airport.iata);
            return (
              <button
                key={airport.iata}
                type="button"
                onClick={() => toggle(airport.iata)}
                className="w-full flex items-center justify-between py-2 px-1 hover:bg-slate-50 text-left"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`h-5 w-5 rounded border flex items-center justify-center ${
                      checked
                        ? "bg-emerald-600 border-emerald-600"
                        : "border-slate-300"
                    }`}
                  >
                    {checked && <Check className="h-3 w-3 text-white" />}
                  </div>
                  <div>
                    <div className="font-medium text-sm">
                      {airport.iata} · {airport.city}
                    </div>
                    <div className="text-xs text-slate-500">{airport.name}</div>
                  </div>
                </div>
                <div className="text-xs text-slate-500">
                  {Math.round(airport.distanceKm)} km
                </div>
              </button>
            );
          })}
        </div>
      )}

      <div className="mt-3 pt-3 border-t border-slate-200 flex justify-between items-center">
        <span className="text-xs text-slate-600">
          {selectedIatas.length} selected
        </span>
        <button
          type="button"
          onClick={onClose}
          className="bg-emerald-600 hover:bg-emerald-700 text-white text-sm px-4 py-1.5 rounded font-medium"
        >
          Done
        </button>
      </div>
    </div>
  );
}
