import fs from "fs";
import path from "path";
import { Airport } from "./types";

export interface AirportRecord extends Airport {
  type: string;
  scheduledService: boolean;
  continent: string;
}

function parseCsvLine(line: string): string[] {
  const fields: string[] = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === "," && !inQuotes) {
      fields.push(current);
      current = "";
    } else {
      current += ch;
    }
  }
  fields.push(current);
  return fields;
}

let cachedAirports: AirportRecord[] | null = null;
let cachedByIata: Record<string, AirportRecord> | null = null;

function loadAirports(): { all: AirportRecord[]; byIata: Record<string, AirportRecord> } {
  if (cachedAirports && cachedByIata) {
    return { all: cachedAirports, byIata: cachedByIata };
  }

  const csvPath = path.join(process.cwd(), "data", "airports.csv");
  const text = fs.readFileSync(csvPath, "utf-8");
  const lines = text.split("\n");

  const airports: AirportRecord[] = [];
  const byIata: Record<string, AirportRecord> = {};

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) continue;

    const fields = parseCsvLine(line);
    const iata = fields[13]?.trim();
    if (!iata || iata.length !== 3) continue;

    const type = fields[2]?.trim();
    if (type === "closed" || type === "heliport" || type === "balloonport") continue;

    const lat = parseFloat(fields[4]);
    const lon = parseFloat(fields[5]);
    if (isNaN(lat) || isNaN(lon)) continue;

    const record: AirportRecord = {
      iata,
      name: fields[3]?.trim() || iata,
      city: fields[10]?.trim() || fields[3]?.trim() || iata,
      country: fields[8]?.trim() || "",
      latitude: lat,
      longitude: lon,
      type,
      scheduledService: fields[11]?.trim() === "yes",
      continent: fields[7]?.trim() || "EU",
    };

    airports.push(record);
    if (!byIata[iata]) byIata[iata] = record;
  }

  cachedAirports = airports;
  cachedByIata = byIata;
  return { all: airports, byIata };
}

export function getAllAirports(): AirportRecord[] {
  return loadAirports().all;
}

export function getAirportByIata(iata: string): AirportRecord | undefined {
  return loadAirports().byIata[iata.toUpperCase()];
}

export function searchAirportsLocal(query: string, limit: number = 10): AirportRecord[] {
  const { all } = loadAirports();
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const exactIata: AirportRecord[] = [];
  const startsWith: AirportRecord[] = [];
  const contains: AirportRecord[] = [];

  for (const a of all) {
    const iata = a.iata.toLowerCase();
    const city = a.city.toLowerCase();
    const name = a.name.toLowerCase();

    if (iata === q) {
      exactIata.push(a);
    } else if (city.startsWith(q) || iata.startsWith(q) || name.startsWith(q)) {
      startsWith.push(a);
    } else if (city.includes(q) || name.includes(q)) {
      contains.push(a);
    }

    if (exactIata.length + startsWith.length >= limit && contains.length === 0) break;
  }

  // Prioritize larger airports with scheduled service
  const score = (a: AirportRecord) => {
    let s = 0;
    if (a.type === "large_airport") s += 100;
    else if (a.type === "medium_airport") s += 50;
    if (a.scheduledService) s += 25;
    return -s;
  };

  exactIata.sort((a, b) => score(a) - score(b));
  startsWith.sort((a, b) => score(a) - score(b));
  contains.sort((a, b) => score(a) - score(b));

  return [...exactIata, ...startsWith, ...contains].slice(0, limit);
}

export function getNearbyAirportsLocal(iata: string, radiusKm: number): AirportRecord[] {
  const { all, byIata } = loadAirports();
  const origin = byIata[iata.toUpperCase()];
  if (!origin) return [];

  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;

  return all
    .filter((other) => other.iata !== origin.iata)
    .filter((other) => {
      const dLat = toRad(other.latitude - origin.latitude);
      const dLon = toRad(other.longitude - origin.longitude);
      const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRad(origin.latitude)) *
          Math.cos(toRad(other.latitude)) *
          Math.sin(dLon / 2) *
          Math.sin(dLon / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      const distance = R * c;
      return distance <= radiusKm;
    })
    .filter((a) => a.scheduledService);
}

export function getLargeAirports(): AirportRecord[] {
  const { all } = loadAirports();
  return all.filter((a) => a.type === "large_airport" && a.scheduledService);
}
