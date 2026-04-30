"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Airport } from "@/lib/flights/types";
import AirportField from "./AirportField";
import NearbyAirportsPicker from "./NearbyAirportsPicker";
import PassengersPopover, { PassengersValue } from "./PassengersPopover";
import LuggagePopover, { LuggageValue } from "./LuggagePopover";
import { Plane, Hotel, Sparkles, ChevronDown } from "lucide-react";

type TripType = "return" | "oneway";

const FLEX_OPTIONS = [
  { value: 0, label: "Exact" },
  { value: 1, label: "± 1 day" },
  { value: 2, label: "± 2 days" },
  { value: 3, label: "± 3 days" },
];

export default function SearchForm() {
  const router = useRouter();
  const [origin, setOrigin] = useState<Airport | null>(null);
  const [destination, setDestination] = useState<Airport | null>(null);
  const [departureDate, setDepartureDate] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [departureFlex, setDepartureFlex] = useState(0);
  const [returnFlex, setReturnFlex] = useState(0);
  const [passengers, setPassengers] = useState<PassengersValue>({
    adults: 1,
    children: [],
    infants: 0,
  });
  const [luggage, setLuggage] = useState<LuggageValue>({ cabin: 1, checked: 0 });
  const [tripType, setTripType] = useState<TripType>("return");
  const [cabin, setCabin] = useState("Economy");
  const [extraOriginIatas, setExtraOriginIatas] = useState<string[]>([]);
  const [showNearbyPicker, setShowNearbyPicker] = useState(false);
  const [loading, setLoading] = useState(false);

  const minDate = new Date().toISOString().split("T")[0];
  const isRoundTrip = tripType === "return";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!origin || !destination || !departureDate) {
      alert("Please fill in From, To, and Departure date");
      return;
    }
    if (isRoundTrip && !returnDate) {
      alert("Please pick a return date");
      return;
    }

    const origins = [origin.iata, ...extraOriginIatas];
    setLoading(true);
    try {
      const res = await fetch("/api/flights/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          origins,
          destination: destination.iata,
          departureDate,
          returnDate: isRoundTrip ? returnDate : undefined,
          departureFlex,
          returnFlex,
          adults: passengers.adults,
          children: passengers.children.length,
          childAges: passengers.children.map((c) => c.age),
          infants: passengers.infants,
          cabinBags: luggage.cabin,
          checkedBags: luggage.checked,
          cabin: cabin.toUpperCase(),
        }),
      });

      if (!res.ok) throw new Error("Search failed");
      const data = await res.json();

      const searchSession = {
        id: data.searchId,
        query: {
          originIata: origin.iata,
          originIatas: origins,
          destinationIata: destination.iata,
          departureDate,
          returnDate: isRoundTrip ? returnDate : undefined,
          departureFlex,
          returnFlex,
          adults: passengers.adults,
          children: passengers.children,
          infants: passengers.infants,
          luggage,
          cabin,
        },
        results: data.results,
        priceCalendar: data.priceCalendar,
        nearby: extraOriginIatas,
        createdAt: new Date().toISOString(),
      };

      sessionStorage.setItem(
        `search-${data.searchId}`,
        JSON.stringify(searchSession)
      );
      router.push(`/results/${data.searchId}`);
    } catch (error) {
      console.error("Search error:", error);
      alert("Failed to search flights. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleOriginChange = (airport: Airport | null) => {
    setOrigin(airport);
    setExtraOriginIatas([]);
    setShowNearbyPicker(false);
  };

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl bg-white shadow-md overflow-visible">
      {/* Tab pills */}
      <div className="flex items-center gap-1 px-4 pt-4">
        <button
          type="button"
          className="flex items-center gap-2 bg-slate-900 text-white rounded-full px-4 py-2 text-sm font-semibold"
        >
          <Plane className="h-4 w-4" />
          Flights
        </button>
        <button
          type="button"
          disabled
          className="flex items-center gap-2 text-slate-700 rounded-full px-4 py-2 text-sm hover:bg-slate-100"
        >
          <Hotel className="h-4 w-4" />
          Hotels
        </button>
        <button
          type="button"
          disabled
          className="flex items-center gap-2 text-slate-700 rounded-full px-4 py-2 text-sm hover:bg-slate-100"
        >
          <Sparkles className="h-4 w-4" />
          AI Mode
          <span className="bg-emerald-100 text-emerald-700 text-[10px] font-bold px-1.5 py-0.5 rounded">
            BETA
          </span>
        </button>
      </div>

      {/* Top dropdown row */}
      <div className="flex flex-wrap items-center gap-2 px-4 py-3 border-b border-slate-100 text-sm">
        <div className="relative">
          <select
            value={tripType}
            onChange={(e) => setTripType(e.target.value as TripType)}
            className="appearance-none bg-transparent pr-6 pl-2 py-1.5 hover:bg-slate-100 rounded font-medium cursor-pointer"
          >
            <option value="return">Return</option>
            <option value="oneway">One-way</option>
          </select>
          <ChevronDown className="absolute right-1 top-1/2 -translate-y-1/2 h-3 w-3 pointer-events-none text-slate-500" />
        </div>

        <div className="relative">
          <select
            value={cabin}
            onChange={(e) => setCabin(e.target.value)}
            className="appearance-none bg-transparent pr-6 pl-2 py-1.5 hover:bg-slate-100 rounded font-medium cursor-pointer"
          >
            <option>Economy</option>
            <option>Premium</option>
            <option>Business</option>
            <option>First</option>
          </select>
          <ChevronDown className="absolute right-1 top-1/2 -translate-y-1/2 h-3 w-3 pointer-events-none text-slate-500" />
        </div>

        <PassengersPopover value={passengers} onChange={setPassengers} />

        <LuggagePopover value={luggage} onChange={setLuggage} />
      </div>

      {/* Main row: From / To / Departure / Return / Explore */}
      <div className="bg-slate-50 p-2 flex flex-col md:flex-row gap-2 items-stretch">
        <div className="flex-1 min-w-0 relative">
          <AirportField
            label="From"
            value={origin}
            onChange={handleOriginChange}
            placeholder="City, airport or place"
            extraChips={extraOriginIatas}
            onAddNearby={origin ? () => setShowNearbyPicker(true) : undefined}
          />
          {showNearbyPicker && origin && (
            <div className="absolute top-full left-0 right-0 z-40 mt-1">
              <NearbyAirportsPicker
                origin={origin}
                selectedIatas={extraOriginIatas}
                onChange={setExtraOriginIatas}
                onClose={() => setShowNearbyPicker(false)}
              />
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <AirportField
            label="To"
            value={destination}
            onChange={setDestination}
            placeholder="City, airport or place"
          />
        </div>

        <div className="flex-1 min-w-0">
          <DateField
            label="Departure"
            value={departureDate}
            flex={departureFlex}
            onFlexChange={setDepartureFlex}
            onChange={setDepartureDate}
            min={minDate}
          />
        </div>

        {isRoundTrip && (
          <div className="flex-1 min-w-0">
            <DateField
              label="Return"
              value={returnDate}
              flex={returnFlex}
              onFlexChange={setReturnFlex}
              onChange={setReturnDate}
              min={departureDate || minDate}
            />
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-400 text-white font-semibold rounded-md px-8 py-3 self-stretch flex items-center justify-center min-w-[110px]"
        >
          {loading ? "..." : "Explore"}
        </button>
      </div>

      {/* Footer */}
      <div className="px-4 py-3 text-xs text-slate-600 flex items-center gap-2 border-t border-slate-100">
        <input type="checkbox" disabled className="rounded" />
        <span>Check accommodation with Kiwi-style Hotels (demo)</span>
      </div>
    </form>
  );
}

function DateField({
  label,
  value,
  onChange,
  flex,
  onFlexChange,
  min,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  flex: number;
  onFlexChange: (n: number) => void;
  min?: string;
}) {
  return (
    <div className="flex flex-col bg-white rounded-md border border-slate-200 px-3 py-2 hover:border-slate-300 h-full">
      <div className="flex items-center justify-between">
        <span className="text-xs text-slate-500">{label}</span>
        <select
          value={flex}
          onChange={(e) => onFlexChange(parseInt(e.target.value))}
          className="text-[10px] text-emerald-700 font-semibold bg-transparent cursor-pointer hover:bg-emerald-50 rounded px-1"
        >
          {FLEX_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
      <input
        type="date"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        min={min}
        className="bg-transparent text-sm focus:outline-none mt-0.5"
      />
    </div>
  );
}
