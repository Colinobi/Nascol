import fs from "fs";
import path from "path";

export interface Airline {
  iata: string;
  icao: string;
  name: string;
  country: string;
  region: string;
  hubs: string[];
}

export interface Aircraft {
  type: string;
  range: "short" | "medium" | "long";
}

const AIRCRAFT_BY_RANGE: Record<string, string[]> = {
  short: ["Airbus A319", "Airbus A320", "Boeing 737-800", "Boeing 737 MAX 8", "Embraer E190", "ATR 72-600"],
  medium: ["Airbus A320", "Airbus A321", "Boeing 737-800", "Boeing 757-200", "Airbus A330-200", "Boeing 787-8"],
  long: ["Boeing 777-300ER", "Boeing 787-9", "Airbus A350-900", "Airbus A380-800", "Boeing 747-400", "Airbus A330-300"],
};

function parseCsvLine(line: string): string[] {
  const fields: string[] = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') inQuotes = !inQuotes;
    else if (ch === "," && !inQuotes) {
      fields.push(current);
      current = "";
    } else current += ch;
  }
  fields.push(current);
  return fields;
}

let cachedAirlines: Airline[] | null = null;
let cachedByIata: Record<string, Airline> | null = null;
let cachedByHub: Record<string, Airline[]> | null = null;
let cachedByRegion: Record<string, Airline[]> | null = null;
let cachedByCountry: Record<string, Airline[]> | null = null;

function load(): {
  all: Airline[];
  byIata: Record<string, Airline>;
  byHub: Record<string, Airline[]>;
  byRegion: Record<string, Airline[]>;
  byCountry: Record<string, Airline[]>;
} {
  if (cachedAirlines && cachedByIata && cachedByHub && cachedByRegion && cachedByCountry) {
    return {
      all: cachedAirlines,
      byIata: cachedByIata,
      byHub: cachedByHub,
      byRegion: cachedByRegion,
      byCountry: cachedByCountry,
    };
  }

  const csvPath = path.join(process.cwd(), "data", "airlines.csv");
  const text = fs.readFileSync(csvPath, "utf-8");
  const lines = text.split("\n");

  const all: Airline[] = [];
  const byIata: Record<string, Airline> = {};
  const byHub: Record<string, Airline[]> = {};
  const byRegion: Record<string, Airline[]> = {};
  const byCountry: Record<string, Airline[]> = {};

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) continue;
    const fields = parseCsvLine(line);
    if (fields.length < 6) continue;

    const hubs = fields[5].split(",").map((s) => s.trim()).filter(Boolean);
    const airline: Airline = {
      iata: fields[0],
      icao: fields[1],
      name: fields[2],
      country: fields[3],
      region: fields[4],
      hubs,
    };

    all.push(airline);
    byIata[airline.iata] = airline;

    for (const hub of hubs) {
      (byHub[hub] = byHub[hub] || []).push(airline);
    }
    (byRegion[airline.region] = byRegion[airline.region] || []).push(airline);
    (byCountry[airline.country] = byCountry[airline.country] || []).push(airline);
  }

  cachedAirlines = all;
  cachedByIata = byIata;
  cachedByHub = byHub;
  cachedByRegion = byRegion;
  cachedByCountry = byCountry;

  return { all, byIata, byHub, byRegion, byCountry };
}

// Continent code → our region key
function continentToRegion(continent: string): string {
  const map: Record<string, string> = {
    NA: "NA",
    SA: "SA",
    EU: "EU",
    AS: "AS",
    AF: "AF",
    OC: "OC",
    AN: "OC",
  };
  return map[continent] || "EU";
}

export interface RouteContext {
  originIata: string;
  originCountry: string;
  originContinent: string;
  destinationIata: string;
  destinationCountry: string;
  destinationContinent: string;
  distanceKm: number;
}

/**
 * Pick a list of plausible airlines for a given route, weighted by relevance.
 * - Airlines with a hub at origin or destination rank highest.
 * - Then airlines from origin or destination country.
 * - Then airlines whose region overlaps with the route.
 * - Long-haul: prefer flag/legacy carriers; short-haul intra-region: include LCCs.
 */
export function airlinesForRoute(ctx: RouteContext, count: number = 6): Airline[] {
  const { byHub, byRegion, byCountry } = load();
  const ranked = new Map<string, { airline: Airline; score: number }>();

  const originRegion = continentToRegion(ctx.originContinent);
  const destRegion = continentToRegion(ctx.destinationContinent);

  function bump(airline: Airline, score: number) {
    const existing = ranked.get(airline.iata);
    if (!existing || existing.score < score) {
      ranked.set(airline.iata, { airline, score });
    }
  }

  // Score 100: hub at origin or destination
  for (const a of byHub[ctx.originIata] || []) bump(a, 100);
  for (const a of byHub[ctx.destinationIata] || []) bump(a, 95);

  // Score 70: from origin or destination country
  for (const a of byCountry[ctx.originCountry] || []) bump(a, 70);
  for (const a of byCountry[ctx.destinationCountry] || []) bump(a, 65);

  // Score 40: from same region as origin/destination
  for (const a of byRegion[originRegion] || []) bump(a, 40);
  for (const a of byRegion[destRegion] || []) bump(a, 38);

  // Filter LCCs out for very long-haul (they don't fly intercontinental)
  const isLongHaul = ctx.distanceKm > 5000;
  const LCC = new Set(["FR", "U2", "W6", "F9", "NK", "WN", "JQ", "VJ", "5J", "AK", "TR", "FD", "QZ", "JT", "G3", "AD", "EW", "HV", "PC", "PG"]);

  const candidates = Array.from(ranked.values())
    .filter(({ airline }) => !isLongHaul || !LCC.has(airline.iata))
    .sort((a, b) => b.score - a.score);

  return candidates.slice(0, count).map((c) => c.airline);
}

export function pickAircraft(distanceKm: number): string {
  let range: keyof typeof AIRCRAFT_BY_RANGE;
  if (distanceKm < 1500) range = "short";
  else if (distanceKm < 5000) range = "medium";
  else range = "long";

  const list = AIRCRAFT_BY_RANGE[range];
  return list[Math.floor(Math.random() * list.length)];
}

export function getAirlineByIata(iata: string): Airline | undefined {
  return load().byIata[iata];
}

export function getAllAirlines(): Airline[] {
  return load().all;
}
