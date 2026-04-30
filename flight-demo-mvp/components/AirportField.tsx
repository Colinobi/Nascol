"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { Airport } from "@/lib/flights/types";
import { X, Plus } from "lucide-react";

interface AirportFieldProps {
  label: string;
  value: Airport | null;
  onChange: (airport: Airport | null) => void;
  placeholder: string;
  extraChips?: string[];
  onAddNearby?: () => void;
}

export default function AirportField({
  label,
  value,
  onChange,
  placeholder,
  extraChips = [],
  onAddNearby,
}: AirportFieldProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [airports, setAirports] = useState<Airport[]>([]);
  const [loading, setLoading] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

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
    } catch {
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
    <div ref={wrapperRef} className="relative h-full">
      <div
        className="bg-white rounded-md border border-slate-200 px-3 py-2 cursor-text hover:border-slate-300 h-full flex flex-col"
        onClick={() => setOpen(true)}
      >
        <span className="text-xs text-slate-500">{label}</span>
        {value ? (
          <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onChange(null);
                setOpen(true);
              }}
              className="inline-flex items-center gap-1 bg-emerald-600 text-white text-xs font-semibold rounded px-2 py-0.5 hover:bg-emerald-700"
              title={`${value.name} (${value.iata})`}
            >
              <span>{value.city}</span>
              <X className="h-3 w-3" />
            </button>
            {extraChips.map((iata) => (
              <span
                key={iata}
                className="inline-flex items-center bg-emerald-100 text-emerald-800 text-xs font-medium rounded px-2 py-0.5"
              >
                +{iata}
              </span>
            ))}
            {onAddNearby && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onAddNearby();
                }}
                className="inline-flex items-center gap-0.5 text-xs text-emerald-700 hover:text-emerald-900 font-medium"
              >
                <Plus className="h-3 w-3" />
                {extraChips.length === 0 ? "Add nearby" : "Edit"}
              </button>
            )}
          </div>
        ) : (
          <span className="text-sm text-slate-400 mt-0.5">{placeholder}</span>
        )}
      </div>

      {open && (
        <div className="absolute top-full left-0 right-0 z-50 mt-1 rounded-md border border-slate-200 bg-white shadow-lg min-w-[280px]">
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
                  className="w-full px-3 py-2 text-left text-sm hover:bg-slate-100 flex items-start gap-3"
                >
                  <div className="bg-slate-100 text-slate-700 font-mono text-xs font-bold px-2 py-1 rounded mt-0.5">
                    {airport.iata}
                  </div>
                  <div className="flex-1">
                    <div className="font-medium">
                      {airport.city}
                      {airport.country && (
                        <span className="text-slate-500 font-normal">, {airport.country}</span>
                      )}
                    </div>
                    <div className="text-xs text-slate-500">{airport.name}</div>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
