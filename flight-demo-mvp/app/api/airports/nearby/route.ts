import { NextRequest, NextResponse } from "next/server";
import { getAirportByIata, getNearbyAirportsLocal } from "@/lib/flights/airports";

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const iata = searchParams.get("iata");
  const radius = parseInt(searchParams.get("radius") || "150");

  if (!iata) return NextResponse.json([]);
  const origin = getAirportByIata(iata);
  if (!origin) return NextResponse.json([]);

  const nearby = getNearbyAirportsLocal(iata, radius)
    .map((airport) => ({
      iata: airport.iata,
      name: airport.name,
      city: airport.city,
      country: airport.country,
      latitude: airport.latitude,
      longitude: airport.longitude,
      distanceKm: haversineKm(
        origin.latitude,
        origin.longitude,
        airport.latitude,
        airport.longitude
      ),
    }))
    .sort((a, b) => a.distanceKm - b.distanceKm);

  return NextResponse.json(nearby);
}
