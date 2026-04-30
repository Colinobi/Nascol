import { NextRequest, NextResponse } from "next/server";
import { searchAirports } from "@/lib/flights/mockData";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const query = searchParams.get("q");

  if (!query || query.length < 1) {
    return NextResponse.json([]);
  }

  const results = searchAirports(query);
  return NextResponse.json(results);
}
