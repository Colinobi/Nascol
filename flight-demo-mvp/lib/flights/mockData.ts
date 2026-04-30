import { Airport, FlightOffer, Segment } from "./types";
import { getAirportByIata, getLargeAirports } from "./airports";
import { Airline, airlinesForRoute, pickAircraft, RouteContext } from "./airlines";

function getRandomElement<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

function generateFlightNumber(carrierIata: string): string {
  return carrierIata + Math.floor(Math.random() * 9000 + 100);
}

function addHours(date: Date, hours: number): Date {
  const result = new Date(date);
  result.setHours(result.getHours() + hours);
  return result;
}

function formatTime(date: Date): string {
  return date.toISOString().slice(0, 19);
}

function haversineDistanceKm(a: Airport, b: Airport): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const x =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.latitude)) *
      Math.cos(toRad(b.latitude)) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
}

function flightDurationHours(distanceKm: number): number {
  return Math.max(1, distanceKm / 850 + 0.5);
}

function generateSegment(
  origin: Airport,
  destination: Airport,
  departureTime: Date,
  airline: Airline
): Segment {
  const distance = haversineDistanceKm(origin, destination);
  const duration = Math.round(flightDurationHours(distance) * 10) / 10;
  const arrivalTime = addHours(departureTime, duration);

  return {
    departure: {
      iata: origin.iata,
      time: formatTime(departureTime),
      terminal: Math.random() > 0.5 ? "1" : "2",
    },
    arrival: {
      iata: destination.iata,
      time: formatTime(arrivalTime),
      terminal: Math.random() > 0.5 ? "A" : "B",
    },
    carrier: {
      iata: airline.iata,
      name: airline.name,
    },
    flightNumber: generateFlightNumber(airline.iata),
    aircraft: pickAircraft(distance),
    duration,
  };
}

function buildRouteContext(origin: any, destination: any): RouteContext {
  return {
    originIata: origin.iata,
    originCountry: origin.country,
    originContinent: origin.continent || "EU",
    destinationIata: destination.iata,
    destinationCountry: destination.country,
    destinationContinent: destination.continent || "EU",
    distanceKm: haversineDistanceKm(origin, destination),
  };
}

export function generateMockFlights(
  originIata: string,
  destinationIata: string,
  departureDate: string,
  returnDate?: string,
  count: number = 12
): FlightOffer[] {
  const origin = getAirportByIata(originIata);
  const destination = getAirportByIata(destinationIata);
  if (!origin || !destination) return [];

  const distanceKm = haversineDistanceKm(origin, destination);
  const basePrice = Math.max(80, Math.round(distanceKm * 0.06));

  const routeContext = buildRouteContext(origin, destination);
  const candidateAirlines = airlinesForRoute(routeContext, 8);
  if (candidateAirlines.length === 0) return [];

  const flights: FlightOffer[] = [];
  const baseDepartureTime = new Date(departureDate + "T08:00:00Z");

  // Stopover candidates: pick large airports that lie roughly between origin and destination
  // Prefer the hubs of our candidate airlines
  const allLarge = getLargeAirports();
  const hubIatas = new Set(candidateAirlines.flatMap((a) => a.hubs));
  const stopPool = allLarge.filter(
    (a) =>
      a.iata !== origin.iata &&
      a.iata !== destination.iata &&
      (hubIatas.has(a.iata) || Math.random() < 0.05)
  );

  for (let i = 0; i < count; i++) {
    const stopProbability = distanceKm > 6000 ? 0.7 : distanceKm > 2000 ? 0.4 : 0.2;
    const numStops = Math.random() < (1 - stopProbability) ? 0 : Math.random() < 0.7 ? 1 : 2;
    const priceVariance = 0.8 + Math.random() * 0.6;
    const totalPrice = Math.round(basePrice * priceVariance + numStops * 30);

    // Pick the airline for this offer (weighted toward higher-ranked candidates)
    const airlineIdx = Math.min(
      Math.floor(Math.pow(Math.random(), 1.4) * candidateAirlines.length),
      candidateAirlines.length - 1
    );
    const airline = candidateAirlines[airlineIdx];

    const outboundSegments: Segment[] = [];
    let currentDeparture: Airport = origin;
    let currentTime = new Date(baseDepartureTime.getTime() + i * 90 * 60 * 1000);

    for (let j = 0; j <= numStops; j++) {
      const next: Airport =
        j === numStops
          ? destination
          : (stopPool.length > 0 ? (getRandomElement(stopPool) as Airport) : destination);
      const segment = generateSegment(currentDeparture, next, currentTime, airline);
      outboundSegments.push(segment);

      if (j < numStops) {
        currentTime = new Date(new Date(segment.arrival.time).getTime() + 90 * 60 * 1000);
      }
      currentDeparture = next;
    }

    const outboundDuration = Math.round(
      outboundSegments.reduce((sum, seg) => sum + seg.duration, 0) +
        Math.max(0, outboundSegments.length - 1)
    );

    const itineraries: { duration: number; segments: Segment[] }[] = [
      { duration: outboundDuration, segments: outboundSegments },
    ];

    if (returnDate) {
      const returnSegments: Segment[] = [];
      const returnStops = Math.random() < (1 - stopProbability) ? 0 : 1;
      let returnCurrent: Airport = destination;
      let returnTime = new Date(
        new Date(returnDate + "T09:00:00Z").getTime() + i * 90 * 60 * 1000
      );

      for (let j = 0; j <= returnStops; j++) {
        const next: Airport =
          j === returnStops
            ? origin
            : (stopPool.length > 0 ? (getRandomElement(stopPool) as Airport) : origin);
        const segment = generateSegment(returnCurrent, next, returnTime, airline);
        returnSegments.push(segment);

        if (j < returnStops) {
          returnTime = new Date(new Date(segment.arrival.time).getTime() + 90 * 60 * 1000);
        }
        returnCurrent = next;
      }

      const returnDuration = Math.round(
        returnSegments.reduce((sum, seg) => sum + seg.duration, 0) +
          Math.max(0, returnSegments.length - 1)
      );

      itineraries.push({ duration: returnDuration, segments: returnSegments });
    }

    const finalPrice = returnDate ? Math.round(totalPrice * 1.7) : totalPrice;

    flights.push({
      id: `flight-${i}`,
      source: "mock",
      instantTicketingRequired: false,
      nonHomogeneous: false,
      oneWay: !returnDate,
      lastTicketingDate: new Date(Date.now() + 7 * 86400000).toISOString(),
      numberOfBookableSeats: Math.floor(Math.random() * 5) + 1,
      itineraries,
      price: {
        total: finalPrice.toString(),
        base: finalPrice.toString(),
        fee: "0",
        grandTotal: finalPrice.toString(),
      },
      pricingOptions: { fareType: ["PUBLISHED"], includedCheckedBagsOnly: true },
      validatingAirlineCodes: [airline.iata],
      travelerPricings: [
        {
          travelerId: "1",
          fareOption: "PUBLISHED",
          travelerType: "ADULT",
          price: { total: finalPrice.toString(), base: finalPrice.toString() },
          fareDetailsBySegment: itineraries[0].segments.map((_: Segment, idx: number) => ({
            segmentId: idx.toString(),
            cabin: "ECONOMY",
            fareBasis: "YFLXEU",
            class: "Y",
            includedCheckedBags: { weight: 23, weightUnit: "KG" },
          })),
        },
      ],
    });
  }

  return flights.sort((a, b) => parseFloat(a.price.total) - parseFloat(b.price.total));
}

export { searchAirportsLocal as searchAirports, getNearbyAirportsLocal as getNearbyAirports } from "./airports";
