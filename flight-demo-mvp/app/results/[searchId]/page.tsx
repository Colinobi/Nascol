"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { FlightOffer, SearchSession } from "@/lib/flights/types";
import FlightCard from "@/components/FlightCard";
import FlightFilters from "@/components/FlightFilters";
import PriceCalendar, { PriceCalendarEntry } from "@/components/PriceCalendar";
import ResultsStats from "@/components/ResultsStats";
import { formatDate, formatPrice } from "@/lib/utils";
import { ArrowRight } from "lucide-react";

type SortType = "best" | "cheapest" | "fastest";

interface ExtendedSession extends SearchSession {
  query: SearchSession["query"] & {
    originIatas?: string[];
    departureFlex?: number;
  };
  priceCalendar?: PriceCalendarEntry[];
}

export default function ResultsPage() {
  const params = useParams();
  const searchId = Array.isArray(params?.searchId)
    ? params.searchId[0]
    : (params?.searchId as string);

  const [search, setSearch] = useState<ExtendedSession | null>(null);
  const [filteredByOthers, setFilteredByOthers] = useState<FlightOffer[]>([]);
  const [originFilter, setOriginFilter] = useState<string | null>(null);
  const [dateFilter, setDateFilter] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<SortType>("best");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const searchData = sessionStorage.getItem(`search-${searchId}`);
    if (searchData) {
      const parsed = JSON.parse(searchData);
      setSearch(parsed);
      setFilteredByOthers(parsed.results);
      setDateFilter(parsed.query.departureDate);
    }
    setLoading(false);
  }, [searchId]);

  const origins: string[] = search?.query.originIatas || [search?.query.originIata || ""];
  const hasMultipleOrigins = origins.length > 1;
  const hasFlexDates = (search?.priceCalendar?.length || 0) > 1;

  const visibleFlights = useMemo(() => {
    let list = filteredByOthers;
    if (originFilter) {
      list = list.filter((f) => f.originIata === originFilter);
    }
    if (dateFilter) {
      list = list.filter(
        (f: any) => !f.departureDateKey || f.departureDateKey === dateFilter
      );
    }
    const sorted = [...list];
    switch (sortBy) {
      case "cheapest":
        sorted.sort((a, b) => parseFloat(a.price.total) - parseFloat(b.price.total));
        break;
      case "fastest":
        sorted.sort((a, b) => a.itineraries[0].duration - b.itineraries[0].duration);
        break;
      case "best":
      default:
        sorted.sort((a, b) => {
          const priceRatio = parseFloat(a.price.total) / parseFloat(b.price.total);
          const durationRatio = a.itineraries[0].duration / b.itineraries[0].duration;
          return priceRatio * 0.6 + durationRatio * 0.4 - 1;
        });
    }
    return sorted;
  }, [filteredByOthers, originFilter, dateFilter, sortBy]);

  const originCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    if (!search) return counts;
    for (const flight of search.results) {
      const o = flight.originIata || "";
      counts[o] = (counts[o] || 0) + 1;
    }
    return counts;
  }, [search]);

  if (loading) {
    return (
      <main className="mx-auto max-w-6xl px-6 py-10">
        <div className="text-center text-slate-500">Loading...</div>
      </main>
    );
  }

  if (!search) {
    return (
      <main className="mx-auto max-w-6xl px-6 py-10">
        <div className="text-center text-slate-500">Search not found</div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl px-4 md:px-6 py-8">
      {/* Header */}
      <header className="mb-6">
        <div className="flex items-center gap-2 text-sm text-slate-500 mb-2">
          <span className="font-mono">{origins.join(" / ")}</span>
          <ArrowRight className="h-3 w-3" />
          <span className="font-mono">{search.query.destinationIata}</span>
          <span className="text-slate-300">·</span>
          <span>{formatDate(search.query.departureDate)}</span>
          {search.query.returnDate && (
            <>
              <ArrowRight className="h-3 w-3" />
              <span>{formatDate(search.query.returnDate)}</span>
            </>
          )}
        </div>
        <h1 className="text-3xl font-bold tracking-tight">
          {visibleFlights.length} flights found
        </h1>
      </header>

      {/* Stats grid */}
      <section className="mb-6">
        <ResultsStats flights={visibleFlights} />
      </section>

      {/* Price calendar (only if flex dates) */}
      {hasFlexDates && search.priceCalendar && (
        <section className="mb-6">
          <PriceCalendar
            entries={search.priceCalendar}
            selectedDate={dateFilter || search.query.departureDate}
            onSelectDate={setDateFilter}
          />
        </section>
      )}

      <div className="rounded-md bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-800 mb-6">
        <strong>Demo:</strong> mock data, no booking. Prices include passenger and bag adjustments.
      </div>

      {/* Origin filter chips */}
      {hasMultipleOrigins && (
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-500 uppercase font-semibold tracking-wide mr-1">
            Origin:
          </span>
          <button
            onClick={() => setOriginFilter(null)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
              originFilter === null
                ? "bg-slate-900 text-white"
                : "bg-white text-slate-700 border border-slate-300 hover:bg-slate-100"
            }`}
          >
            All ({search.results.length})
          </button>
          {origins.map((iata) => (
            <button
              key={iata}
              onClick={() => setOriginFilter(iata)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                originFilter === iata
                  ? "bg-emerald-600 text-white"
                  : "bg-white text-slate-700 border border-slate-300 hover:bg-slate-100"
              }`}
            >
              {iata} ({originCounts[iata] || 0})
            </button>
          ))}
        </div>
      )}

      {/* Sort tabs */}
      <div className="mb-6 border-b border-slate-200">
        <div className="flex gap-1">
          {(["best", "cheapest", "fastest"] as SortType[]).map((type) => {
            const count = visibleFlights.length;
            const label = type.charAt(0).toUpperCase() + type.slice(1);
            const subtitle =
              type === "cheapest"
                ? count > 0
                  ? `from ${formatPrice(Math.min(...visibleFlights.map((f) => parseFloat(f.price.total))))}`
                  : ""
                : type === "fastest"
                ? count > 0
                  ? `${visibleFlights[0]?.itineraries[0].duration}h min`
                  : ""
                : "Recommended";
            return (
              <button
                key={type}
                onClick={() => setSortBy(type)}
                className={`px-4 py-3 transition-colors text-left ${
                  sortBy === type
                    ? "border-b-2 border-emerald-600 text-emerald-700"
                    : "border-b-2 border-transparent text-slate-600 hover:text-slate-900"
                }`}
              >
                <div className="font-semibold text-sm">{label}</div>
                <div className="text-xs text-slate-500">{subtitle}</div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-4">
        {/* Filters sidebar */}
        <aside className="md:col-span-1">
          <FlightFilters flights={search.results} onFiltersChange={setFilteredByOthers} />
        </aside>

        {/* Results */}
        <div className="md:col-span-3">
          {visibleFlights.length === 0 ? (
            <div className="rounded-lg border border-slate-200 bg-white p-6 text-center text-slate-500">
              No flights match your filters
            </div>
          ) : (
            <div className="space-y-3">
              {visibleFlights.map((flight) => (
                <FlightCard
                  key={flight.id}
                  flight={flight}
                  highlightOrigin={hasMultipleOrigins}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
