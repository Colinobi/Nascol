# Flight Search MVP

A Kiwi.com-style flight discovery application built with Next.js and mock flight data.

## Features

### ✈️ Flight Search
- **One-way & Round-trip** flight search
- **Airport autocomplete** with city/airport name/code search
- **Nearby airports** feature with configurable radius (50/100/250 km)
- **Flexible passenger** selection (1-9 adults)
- **Real-time** mock flight generation

### 📊 Results & Filtering
- **Multiple sort options**: Best, Cheapest, Fastest
- **Filters**: Stops, Airlines
- **Detailed flight information**: Segments, terminals, aircraft, duration
- **Seat availability** display
- **Flight details drawer** with comprehensive segment information

### 🗺️ Explore Destinations
- **Destination discovery** from your origin airport
- **Cheapest destinations** highlighted
- **Carrier and stop information** at a glance
- **One-click** search from destination cards

## Tech Stack

- **Frontend**: Next.js 16, React 19, TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: Lucide React icons
- **Form Handling**: React Hook Form, Zod validation
- **HTTP Client**: Fetch API

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

1. **Extract node modules**:
```bash
tar -xzf node_modules.tar.gz && rm node_modules.tar.gz
```

2. **Start development server**:
```bash
npm run dev
```

3. **Open in browser**:
```
http://localhost:3000
```

## Project Structure

```
app/
  page.tsx              # Home page with search form
  layout.tsx            # Root layout with navigation
  results/
    [searchId]/
      page.tsx          # Results page with filtering and sorting
  explore/
    page.tsx            # Destination exploration page
  api/
    airports/
      search/           # Airport autocomplete endpoint
    flights/
      search/           # Flight search endpoint
    explore/            # Destination discovery endpoint

components/
  SearchForm.tsx        # Main search form component
  AirportCombobox.tsx   # Airport selector with autocomplete
  FlightCard.tsx        # Individual flight offer card
  FlightFilters.tsx     # Results filtering component

lib/
  flights/
    types.ts            # TypeScript type definitions
    mockData.ts         # Mock flight data generator and airport database
  utils.ts              # Utility functions (formatting, calculations)
```

## Mock Data

The app generates realistic mock flight data on-the-fly. The mock generator includes:

- **15 major international airports** (AMS, BKK, LHR, CDG, JFK, LAX, etc.)
- **15 major airlines** with authentic codes and names
- **Dynamic flight generation** with random stops, carriers, and prices
- **Realistic pricing** based on distance and stops
- **Nearby airport calculation** using haversine distance formula

## API Endpoints

### POST `/api/flights/search`
Search for flights between two airports.

**Request**:
```json
{
  "origin": "AMS",
  "destination": "BKK",
  "departureDate": "2026-05-15",
  "returnDate": "2026-05-22",
  "adults": 1,
  "cabin": "ECONOMY",
  "nearbyRadius": 100
}
```

**Response**:
```json
{
  "searchId": "abc123def",
  "query": {...},
  "results": [/* flight offers */],
  "nearbyAirports": ["AMS", "DUS", "BRU"],
  "count": 15
}
```

### GET `/api/airports/search?q=Amsterdam`
Search for airports by IATA code, city, or name.

**Response**:
```json
[
  {
    "iata": "AMS",
    "name": "Amsterdam Airport Schiphol",
    "city": "Amsterdam",
    "country": "Netherlands",
    "latitude": 52.3086,
    "longitude": 4.764
  }
]
```

### POST `/api/explore`
Discover cheapest destinations from an origin.

**Request**:
```json
{
  "origin": "AMS",
  "departureDate": "2026-05-15"
}
```

**Response**:
```json
{
  "destinations": [
    {
      "airport": {...},
      "price": "150",
      "carrier": "KLM",
      "stops": 0
    }
  ]
}
```

## Features & Usage

### Search Flights
1. Select departure city (with autocomplete)
2. Select destination city
3. Choose departure date (and return date for round-trips)
4. Select number of passengers
5. Optionally enable nearby airports search
6. Click "Search flights"

### View & Filter Results
- **Sort by**: Best value, Cheapest, Fastest
- **Filter by**: Number of stops, Airline
- **Expand cards** to see detailed segment information
- **Demo notice**: Booking is not functional (this is a demo)

### Explore Destinations
1. Select your departure airport
2. Choose a date
3. See cheapest destinations sorted by price
4. Click any destination to search flights

## Development Notes

### Adding a Real Flight API

To replace mock data with a real flight API:

1. Update `lib/flights/mockData.ts` to fetch from your provider
2. Implement provider-specific normalization in `lib/flights/normalize.ts`
3. Update API routes to call the real provider instead
4. Add `.env.local` with provider credentials:
   ```
   FLIGHT_API_KEY=your_key_here
   ```

### Future Enhancements (Out of Scope for MVP)

- Booking integration
- Payment processing
- User accounts & saved searches
- Email price alerts
- Real-time pricing from actual providers
- Seat selection
- Baggage upsells
- Multi-provider comparison
- Mobile app
- Admin dashboard

## Demo Disclaimer

This is an MVP demonstration with mock flight data for UI/UX testing. Real flight data integration requires:
- A valid flight provider API (Skyscanner, Amadeus, Duffel, etc.)
- Provider API credentials
- Request/response normalization
- Rate limiting & caching
- Error handling for real API failures

Booking functionality is explicitly disabled in this demo.

## Building & Deployment

### Local Build
```bash
npm run build
npm start
```

### Deploy to Vercel
```bash
# Push to GitHub first
git push origin main

# Deploy via Vercel Dashboard or CLI
vercel deploy
```

## License

Built at Break the Paywall Hackathon
