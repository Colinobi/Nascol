"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Airport } from "@/lib/flights/types";
import AirportCombobox from "@/components/AirportCombobox";
import { formatPrice } from "@/lib/utils";

interface Destination {
  airport: Airport;
  price: string;
  carrier: string;
  stops: number;
}

export default function ExplorePage() {
  const router = useRouter();
  const [origin, setOrigin] = useState<Airport | null>(null);
  const [departureDate, setDepartureDate] = useState("");
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(false);

  const minDate = new Date().toISOString().split("T")[0];

  const handleExplore = async () => {
    if (!origin || !departureDate) {
      alert("Please select an origin and date");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/explore", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          origin: origin.iata,
          departureDate,
        }),
      });

      if (!res.ok) throw new Error("Explore failed");
      const data = await res.json();
      setDestinations(data.destinations);
    } catch (error) {
      console.error("Explore error:", error);
      alert("Failed to load destinations. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSelectDestination = (destination: Airport) => {
    router.push(
      `/results/explore?origin=${origin?.iata}&destination=${destination.iata}&departureDate=${departureDate}`
    );
  };

  return (
    <main className="mx-auto max-w-4xl px-6 py-10">
      <header className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight">Explore Destinations</h1>
        <p className="mt-2 text-slate-600">
          Find the cheapest flights from your chosen airport
        </p>
      </header>

      {/* Search controls */}
      <div className="rounded-lg border border-slate-200 bg-white p-6 mb-8">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 mb-4">
          <div>
            <AirportCombobox
              value={origin}
              onChange={setOrigin}
              label="From"
              placeholder="Departure city"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-slate-700">Departure date</label>
            <input
              type="date"
              value={departureDate}
              onChange={(e) => setDepartureDate(e.target.value)}
              min={minDate}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div className="flex items-end">
            <button
              onClick={handleExplore}
              disabled={loading}
              className="w-full rounded-md bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:bg-slate-400"
            >
              {loading ? "Loading..." : "Explore"}
            </button>
          </div>
        </div>

        <div className="rounded-md bg-blue-50 border border-blue-200 p-3 text-sm text-blue-900">
          <strong>Tip:</strong> We'll show you the cheapest destinations from your origin on that date.
        </div>
      </div>

      {/* Destinations grid */}
      {destinations.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {destinations.map((dest) => (
            <button
              key={dest.airport.iata}
              onClick={() => handleSelectDestination(dest.airport)}
              className="rounded-lg border border-slate-200 bg-white p-6 text-left hover:shadow-lg transition-shadow"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="text-lg font-semibold">{dest.airport.city}</h3>
                  <p className="text-sm text-slate-600">{dest.airport.iata}</p>
                </div>
                <div className="text-2xl font-bold text-blue-600">
                  {formatPrice(dest.price)}
                </div>
              </div>

              <div className="space-y-1 text-sm text-slate-600">
                <p>{dest.carrier}</p>
                <p>
                  {dest.stops === 0 ? "Nonstop" : dest.stops === 1 ? "1 stop" : `${dest.stops} stops`}
                </p>
              </div>

              <div className="mt-4 text-blue-600 text-sm font-medium">
                View flights →
              </div>
            </button>
          ))}
        </div>
      )}

      {destinations.length === 0 && !loading && departureDate && origin && (
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-8 text-center text-slate-600">
          <p>No destinations found. Try a different date.</p>
        </div>
      )}
    </main>
  );
}
