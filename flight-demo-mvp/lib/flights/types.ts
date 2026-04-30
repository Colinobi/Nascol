export interface Airport {
  iata: string;
  name: string;
  city: string;
  country: string;
  latitude: number;
  longitude: number;
}

export interface Segment {
  departure: {
    iata: string;
    time: string;
    terminal?: string;
  };
  arrival: {
    iata: string;
    time: string;
    terminal?: string;
  };
  carrier: {
    iata: string;
    name: string;
  };
  flightNumber: string;
  aircraft?: string;
  duration: number;
}

export interface FlightOffer {
  id: string;
  source: string;
  originIata?: string;
  instantTicketingRequired: boolean;
  nonHomogeneous: boolean;
  oneWay: boolean;
  lastTicketingDate: string;
  numberOfBookableSeats: number;
  itineraries: {
    duration: number;
    segments: Segment[];
  }[];
  price: {
    total: string;
    base: string;
    fee: string;
    grandTotal: string;
  };
  pricingOptions?: {
    fareType: string[];
    includedCheckedBagsOnly: boolean;
  };
  validatingAirlineCodes: string[];
  travelerPricings: {
    travelerId: string;
    fareOption: string;
    travelerType: string;
    price: {
      total: string;
      base: string;
    };
    fareDetailsBySegment: {
      segmentId: string;
      cabin: string;
      fareBasis: string;
      class: string;
      includedCheckedBags: {
        weight: number;
        weightUnit: string;
      };
    }[];
  }[];
}

export interface SearchQuery {
  originIata: string;
  destinationIata: string;
  departureDate: string;
  returnDate?: string;
  adults: number;
  cabin: string;
}

export interface SearchSession {
  id: string;
  query: SearchQuery;
  results: FlightOffer[];
  createdAt: string;
  nearby?: string[];
}
