import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { generateMockFlights } from "@/lib/flights/mockData";
import { getLargeAirports, getAirportByIata } from "@/lib/flights/airports";

const ExploreQuerySchema = z.object({
  origin: z.string().length(3),
  departureDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const query = ExploreQuerySchema.parse(body);

    if (!getAirportByIata(query.origin)) {
      return NextResponse.json({ destinations: [] });
    }

    // Use only large airports as candidate destinations to keep this snappy
    const candidates = getLargeAirports()
      .filter((a) => a.iata !== query.origin)
      .slice(0, 80);

    const destinations = candidates
      .map((destination) => {
        const flights = generateMockFlights(
          query.origin,
          destination.iata,
          query.departureDate,
          undefined,
          3
        );

        if (flights.length === 0) return null;

        const cheapest = flights.reduce((min, f) =>
          parseFloat(f.price.total) < parseFloat(min.price.total) ? f : min
        );

        return {
          airport: {
            iata: destination.iata,
            name: destination.name,
            city: destination.city,
            country: destination.country,
            latitude: destination.latitude,
            longitude: destination.longitude,
          },
          price: cheapest.price.total,
          carrier: cheapest.itineraries[0].segments[0].carrier.name,
          stops: cheapest.itineraries[0].segments.length - 1,
        };
      })
      .filter((d): d is NonNullable<typeof d> => d !== null)
      .sort((a, b) => parseFloat(a.price) - parseFloat(b.price))
      .slice(0, 12);

    return NextResponse.json({ destinations });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
