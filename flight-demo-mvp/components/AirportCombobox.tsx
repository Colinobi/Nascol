"use client";

import { useState, useCallback } from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import { Airport } from "@/lib/flights/types";

interface AirportComboboxProps {
  value: Airport | null;
  onChange: (airport: Airport) => void;
  label?: string;
  placeholder?: string;
}

export default function AirportCombobox({
  value,
  onChange,
  label = "Airport",
  placeholder = "Search airports...",
}: AirportComboboxProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [airports, setAirports] = useState<Airport[]>([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = useCallback(async (query: string) => {
    setSearch(query);
    if (!query || query.length < 1) {
      setAirports([]);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/airports/search?q=${encodeURIComponent(query)}`);
      const data = await res.json();
      setAirports(data);
    } catch (error) {
      console.error("Failed to search airports:", error);
      setAirports([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleSelect = (airport: Airport) => {
    onChange(airport);
    setOpen(false);
    setSearch("");
    setAirports([]);
  };

  return (
    <div className="relative">
      <label className="text-sm font-medium text-slate-700">{label}</label>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-left text-sm shadow-sm hover:bg-slate-50 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
      >
        <div className="flex items-center justify-between">
          <div>
            {value ? (
              <div>
                <div className="font-semibold">{value.iata}</div>
                <div className="text-xs text-slate-500">{value.city}</div>
              </div>
            ) : (
              <span className="text-slate-500">{placeholder}</span>
            )}
          </div>
          <ChevronsUpDown className="h-4 w-4 text-slate-400" />
        </div>
      </button>

      {open && (
        <div className="absolute top-full left-0 right-0 z-50 mt-1 rounded-md border border-slate-200 bg-white shadow-lg">
          <input
            type="text"
            placeholder="Search airports..."
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            className="w-full border-b border-slate-200 px-3 py-2 text-sm focus:outline-none"
            autoFocus
          />
          <div className="max-h-60 overflow-y-auto">
            {loading ? (
              <div className="px-3 py-2 text-sm text-slate-500">Loading...</div>
            ) : airports.length === 0 ? (
              <div className="px-3 py-2 text-sm text-slate-500">
                {search ? "No airports found" : "Start typing to search"}
              </div>
            ) : (
              airports.map((airport) => (
                <button
                  key={airport.iata}
                  type="button"
                  onClick={() => handleSelect(airport)}
                  className="w-full px-3 py-2 text-left text-sm hover:bg-slate-100 flex items-center justify-between"
                >
                  <div>
                    <div className="font-semibold">{airport.iata}</div>
                    <div className="text-xs text-slate-600">
                      {airport.city}, {airport.country}
                    </div>
                    <div className="text-xs text-slate-500">{airport.name}</div>
                  </div>
                  {value?.iata === airport.iata && (
                    <Check className="h-4 w-4 text-blue-500" />
                  )}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
