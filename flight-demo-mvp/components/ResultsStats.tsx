"use client";

import { FlightOffer } from "@/lib/flights/types";
import { formatPrice, calculateDurationText } from "@/lib/utils";
import { TrendingDown, Clock, Layers, Plane } from "lucide-react";

interface ResultsStatsProps {
  flights: FlightOffer[];
}

export default function ResultsStats({ flights }: ResultsStatsProps) {
  if (flights.length === 0) return null;

  const prices = flights.map((f) => parseFloat(f.price.total));
  const durations = flights.map((f) => f.itineraries[0].duration);

  const minPrice = Math.min(...prices);
  const avgPrice = prices.reduce((s, p) => s + p, 0) / prices.length;
  const maxPrice = Math.max(...prices);
  const minDuration = Math.min(...durations);
  const avgDuration = durations.reduce((s, d) => s + d, 0) / durations.length;

  const nonstopCount = flights.filter(
    (f) => f.itineraries[0].segments.length === 1
  ).length;
  const nonstopPct = Math.round((nonstopCount / flights.length) * 100);

  const carriers = new Set(
    flights.flatMap((f) => f.itineraries[0].segments.map((s) => s.carrier.iata))
  );

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      <Stat
        icon={<TrendingDown className="h-4 w-4" />}
        label="Cheapest"
        primary={formatPrice(minPrice)}
        secondary={`avg ${formatPrice(avgPrice)} · max ${formatPrice(maxPrice)}`}
        accent="emerald"
      />
      <Stat
        icon={<Clock className="h-4 w-4" />}
        label="Shortest"
        primary={calculateDurationText(minDuration)}
        secondary={`avg ${calculateDurationText(avgDuration)}`}
        accent="blue"
      />
      <Stat
        icon={<Layers className="h-4 w-4" />}
        label="Nonstop"
        primary={`${nonstopCount}`}
        secondary={`of ${flights.length} (${nonstopPct}%)`}
        accent="violet"
      />
      <Stat
        icon={<Plane className="h-4 w-4" />}
        label="Airlines"
        primary={`${carriers.size}`}
        secondary={`across ${flights.length} flights`}
        accent="amber"
      />
    </div>
  );
}

const ACCENT_CLASSES: Record<string, string> = {
  emerald: "bg-emerald-50 text-emerald-700 border-emerald-100",
  blue: "bg-blue-50 text-blue-700 border-blue-100",
  violet: "bg-violet-50 text-violet-700 border-violet-100",
  amber: "bg-amber-50 text-amber-700 border-amber-100",
};

function Stat({
  icon,
  label,
  primary,
  secondary,
  accent,
}: {
  icon: React.ReactNode;
  label: string;
  primary: string;
  secondary: string;
  accent: keyof typeof ACCENT_CLASSES | string;
}) {
  const accentClasses = ACCENT_CLASSES[accent] || ACCENT_CLASSES.emerald;
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3">
      <div className="flex items-center gap-2 mb-1">
        <span className={`p-1 rounded border ${accentClasses}`}>{icon}</span>
        <span className="text-xs font-medium text-slate-600 uppercase tracking-wide">
          {label}
        </span>
      </div>
      <div className="text-xl font-bold text-slate-900">{primary}</div>
      <div className="text-xs text-slate-500 mt-0.5">{secondary}</div>
    </div>
  );
}
