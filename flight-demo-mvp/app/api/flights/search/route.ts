import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { generateMockFlights } from "@/lib/flights/mockData";
import { getAirportByIata } from "@/lib/flights/airports";

const SearchQuerySchema = z.object({
  origins: z.array(z.string().length(3)).min(1).max(10),
  destination: z.string().length(3),
  departureDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  returnDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  departureFlex: z.coerce.number().int().min(0).max(3).default(0),
  returnFlex: z.coerce.number().int().min(0).max(3).default(0),
  adults: z.coerce.number().int().min(1).max(9).default(1),
  children: z.coerce.number().int().min(0).max(8).default(0),
  childAges: z.array(z.number().int().min(0).max(17)).default([]),
  infants: z.coerce.number().int().min(0).max(9).default(0),
  cabinBags: z.coerce.number().int().min(0).max(2).default(1),
  checkedBags: z.coerce.number().int().min(0).max(3).default(0),
  cabin: z.string().default("ECONOMY"),
});

function shiftDate(isoDate: string, days: number): string {
  const d = new Date(isoDate + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function priceMultiplier(passengers: { adults: number; childAges: number[]; infants: number }, bags: { checkedBags: number }): number {
  // Adults full, children 75%, infants 10%, +$40 per checked bag per pax
  const childTotal = passengers.childAges.reduce(
    (sum, age) => sum + (age <= 1 ? 0.1 : age < 12 ? 0.75 : 1),
    0
  );
  return passengers.adults + childTotal + passengers.infants * 0.1;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const query = SearchQuerySchema.parse(body);

    const validOrigins = query.origins.filter((o) => getAirportByIata(o));
    if (validOrigins.length === 0) {
      return NextResponse.json({ error: "No valid origins" }, { status: 400 });
    }

    // Build date set for departure flex
    const departureDates: string[] = [];
    for (let d = -query.departureFlex; d <= query.departureFlex; d++) {
      departureDates.push(shiftDate(query.departureDate, d));
    }

    const paxMultiplier = priceMultiplier(
      { adults: query.adults, childAges: query.childAges, infants: query.infants },
      { checkedBags: query.checkedBags }
    );
    const baggageFee = query.checkedBags * 40 * (query.adults + query.children);

    const allFlights: any[] = [];
    const priceCalendar: { date: string; minPrice: number | null; flights: number }[] = [];

    for (const date of departureDates) {
      const dateFlights: any[] = [];

      for (const originIata of validOrigins) {
        const perOriginCount = validOrigins.length === 1 ? 10 : 6;
        const flights = generateMockFlights(
          originIata,
          query.destination,
          date,
          query.returnDate, // keep return same for now (return-side flex would explode combinations)
          perOriginCount
        );

        for (const flight of flights) {
          const baseTotal = parseFloat(flight.price.total);
          const adjustedTotal = Math.round(baseTotal * paxMultiplier + baggageFee);
          dateFlights.push({
            ...flight,
            id: `${date}-${originIata}-${flight.id}`,
            originIata,
            departureDateKey: date,
            price: {
              ...flight.price,
              total: adjustedTotal.toString(),
              grandTotal: adjustedTotal.toString(),
            },
          });
        }
      }

      const minPrice = dateFlights.length
        ? Math.min(...dateFlights.map((f) => parseFloat(f.price.total)))
        : null;

      priceCalendar.push({
        date,
        minPrice,
        flights: dateFlights.length,
      });

      allFlights.push(...dateFlights);
    }

    allFlights.sort(
      (a, b) => parseFloat(a.price.total) - parseFloat(b.price.total)
    );

    const searchId = Math.random().toString(36).substring(2, 11);

    return NextResponse.json({
      searchId,
      query,
      results: allFlights,
      priceCalendar,
      count: allFlights.length,
    });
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
