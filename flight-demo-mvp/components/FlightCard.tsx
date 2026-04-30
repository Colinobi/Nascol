"use client";

import { useState } from "react";
import { FlightOffer, Segment } from "@/lib/flights/types";
import { formatPrice, formatTime, calculateDurationText, getStopsText } from "@/lib/utils";
import { ChevronDown, Plane, MapPin, Clock } from "lucide-react";

interface FlightCardProps {
  flight: FlightOffer;
  highlightOrigin?: boolean;
}

export default function FlightCard({ flight, highlightOrigin }: FlightCardProps) {
  const [expanded, setExpanded] = useState(false);

  const outbound = flight.itineraries[0];
  const returnLeg = flight.itineraries[1];

  return (
    <div className="rounded-lg border border-slate-200 bg-white overflow-hidden hover:shadow-md hover:border-slate-300 transition-all">
      {highlightOrigin && flight.originIata && (
        <div className="bg-emerald-50 border-b border-emerald-100 px-5 py-1 text-xs text-emerald-800 font-medium flex items-center gap-1.5">
          <MapPin className="h-3 w-3" />
          Departs from {flight.originIata}
        </div>
      )}

      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full px-5 py-4 hover:bg-slate-50 transition-colors text-left"
      >
        <div className="flex items-stretch gap-5">
          {/* Itineraries */}
          <div className="flex-1 min-w-0 space-y-3">
            <ItineraryRow label="Outbound" segments={outbound.segments} duration={outbound.duration} />
            {returnLeg && (
              <>
                <div className="h-px bg-slate-100" />
                <ItineraryRow label="Return" segments={returnLeg.segments} duration={returnLeg.duration} />
              </>
            )}
          </div>

          {/* Right: price */}
          <div className="border-l border-slate-100 pl-5 flex flex-col justify-between min-w-[140px]">
            <div className="text-right">
              <div className="text-xs text-slate-500 mb-0.5">Total</div>
              <div className="text-2xl font-bold text-slate-900 leading-tight">
                {formatPrice(flight.price.total)}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                {flight.numberOfBookableSeats < 3 ? (
                  <span className="text-red-600 font-semibold">
                    Only {flight.numberOfBookableSeats} left
                  </span>
                ) : (
                  <span>{flight.numberOfBookableSeats} seats</span>
                )}
              </div>
            </div>
            <div className="text-right text-xs mt-2">
              <span className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-700">
                Details
                <ChevronDown
                  className={`h-3 w-3 transition-transform ${expanded ? "rotate-180" : ""}`}
                />
              </span>
            </div>
          </div>
        </div>
      </button>

      {expanded && (
        <div className="border-t border-slate-100 bg-slate-50 px-5 py-4 text-sm space-y-4">
          <SegmentDetails label="Outbound" segments={outbound.segments} />
          {returnLeg && <SegmentDetails label="Return" segments={returnLeg.segments} />}

          <div className="flex justify-between items-center pt-3 border-t border-slate-200">
            <div className="text-xs text-slate-600">
              23 kg checked bag included • {flight.numberOfBookableSeats} seats available
            </div>
            <button
              type="button"
              className="bg-emerald-600 text-white px-4 py-1.5 rounded text-xs font-semibold hover:bg-emerald-700"
              disabled
              title="Demo mode — booking disabled"
            >
              Book (demo)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function ItineraryRow({
  label,
  segments,
  duration,
}: {
  label: string;
  segments: Segment[];
  duration: number;
}) {
  const first = segments[0];
  const last = segments[segments.length - 1];
  const stops = segments.length - 1;
  const carriers = Array.from(new Set(segments.map((s) => s.carrier.iata)));

  return (
    <div className="flex items-center gap-4">
      <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold w-14">
        {label}
      </div>

      {/* Times + IATAs */}
      <div className="flex items-center gap-3 min-w-[180px]">
        <div className="text-right">
          <div className="text-base font-semibold text-slate-900">
            {formatTime(first.departure.time)}
          </div>
          <div className="text-xs text-slate-500 font-mono">{first.departure.iata}</div>
        </div>
        <Plane className="h-3 w-3 text-slate-400" />
        <div className="text-left">
          <div className="text-base font-semibold text-slate-900">
            {formatTime(last.arrival.time)}
          </div>
          <div className="text-xs text-slate-500 font-mono">{last.arrival.iata}</div>
        </div>
      </div>

      {/* Visual track */}
      <div className="flex-1 hidden md:block">
        <div className="flex items-center">
          <div className="h-px flex-1 bg-slate-200" />
          {Array.from({ length: stops }).map((_, i) => (
            <div key={i} className="h-1.5 w-1.5 rounded-full bg-slate-300 mx-0.5" />
          ))}
          <div className="h-px flex-1 bg-slate-200" />
        </div>
        <div className="flex items-center justify-between mt-1 text-[11px] text-slate-500">
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {calculateDurationText(duration)}
          </span>
          <span
            className={`font-medium ${
              stops === 0 ? "text-emerald-700" : stops === 1 ? "text-amber-700" : "text-red-700"
            }`}
          >
            {getStopsText(stops)}
          </span>
        </div>
      </div>

      {/* Carriers */}
      <div className="text-right min-w-[60px]">
        {carriers.map((c) => (
          <div key={c} className="font-mono text-xs font-bold text-slate-700">
            {c}
          </div>
        ))}
      </div>
    </div>
  );
}

function SegmentDetails({ label, segments }: { label: string; segments: Segment[] }) {
  return (
    <div>
      <h4 className="text-xs font-bold uppercase tracking-wide text-slate-500 mb-2">{label}</h4>
      <div className="space-y-2">
        {segments.map((segment, idx) => (
          <div key={idx} className="bg-white p-3 rounded border border-slate-200 text-xs">
            <div className="flex justify-between font-semibold mb-1">
              <span>
                {segment.carrier.name} {segment.flightNumber}
              </span>
              <span className="text-slate-600">{segment.aircraft || "Aircraft"}</span>
            </div>
            <div className="flex justify-between text-slate-700 mb-1">
              <span>
                <span className="font-mono font-bold">{segment.departure.iata}</span>{" "}
                {segment.departure.time.split("T")[1].slice(0, 5)}
                {segment.departure.terminal ? ` · T${segment.departure.terminal}` : ""}
              </span>
              <span>
                <span className="font-mono font-bold">{segment.arrival.iata}</span>{" "}
                {segment.arrival.time.split("T")[1].slice(0, 5)}
                {segment.arrival.terminal ? ` · T${segment.arrival.terminal}` : ""}
              </span>
            </div>
            <div className="text-slate-500">{calculateDurationText(segment.duration)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
