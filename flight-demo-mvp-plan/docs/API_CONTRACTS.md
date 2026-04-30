# API Contracts

No caching, no rate limiting, no background jobs. All endpoints are direct server route handlers.

## GET /api/airports/search?q=amsterdam

Searches local airport database.

### Response

```json
{
  "airports": [
    {
      "id": "uuid",
      "iataCode": "AMS",
      "name": "Amsterdam Airport Schiphol",
      "city": "Amsterdam",
      "countryCode": "NL",
      "latitude": 52.3086,
      "longitude": 4.7639,
      "rankScore": 1
    }
  ]
}
```

## GET /api/airports/:iata/nearby?radiusKm=250

Returns nearby commercial airports from local database.

### Response

```json
{
  "origin": "AMS",
  "radiusKm": 250,
  "airports": [
    {
      "iataCode": "AMS",
      "name": "Amsterdam Airport Schiphol",
      "city": "Amsterdam",
      "countryCode": "NL",
      "distanceKm": 0,
      "isPrimary": true
    }
  ]
}
```

## POST /api/flights/search

Creates a search session, calls the provider, stores results, and returns the search ID and current results.

### Request

```json
{
  "tripType": "return",
  "originIata": "AMS",
  "destinationIata": "BKK",
  "departureDate": "2026-08-10",
  "returnDate": "2026-08-24",
  "adults": 1,
  "cabinClass": "economy",
  "currency": "EUR",
  "locale": "en-GB",
  "market": "NL",
  "includeNearbyOrigins": true,
  "nearbyRadiusKm": 250,
  "directOnly": false
}
```

### Response

```json
{
  "searchId": "uuid",
  "status": "completed",
  "results": [
    {
      "id": "uuid",
      "price": 642,
      "currency": "EUR",
      "durationMinutes": 920,
      "stops": 1,
      "carriers": ["KLM", "Thai Airways"],
      "reliabilityScore": 88,
      "reliabilityLabel": "Reliable",
      "segments": [
        {
          "originIata": "AMS",
          "destinationIata": "IST",
          "departureTime": "2026-08-10T10:15:00Z",
          "arrivalTime": "2026-08-10T14:45:00Z",
          "carrierName": "Turkish Airlines",
          "flightNumber": "TK1952"
        }
      ]
    }
  ]
}
```

## GET /api/flights/search/:searchId

Reads stored results from database. This is not a cache; it is the persisted record of a search that already happened.

### Response

Same result shape as POST /api/flights/search.

## GET /api/explore/anywhere?originIata=AMS&departureDate=2026-08-10&currency=EUR

Calls provider exploratory/indicative search and returns destination ideas. Do not store results in a cache table for MVP.

### Response

```json
{
  "originIata": "AMS",
  "currency": "EUR",
  "destinations": [
    {
      "destinationIata": "BKK",
      "city": "Bangkok",
      "country": "Thailand",
      "minPrice": 612,
      "isIndicative": true,
      "provider": "skyscanner"
    }
  ]
}
```

## Validation rules

- `originIata` must be 3 uppercase letters.
- `destinationIata` must be 3 uppercase letters unless using "ANYWHERE".
- `departureDate` must be a valid future date.
- `returnDate` is required only for return trips.
- `returnDate` must be after `departureDate`.
- `adults` must be 1–9.
- `nearbyRadiusKm` must be one of 50, 100, 250.
- `cabinClass` MVP value is `economy`.
