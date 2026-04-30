# Flight Search Demo MVP

A demo MVP for a Kiwi.com-style flight discovery app.

This is not a full travel product. It does not include booking, payments, ticketing, refunds, cancellation flows, support tooling, queues, caching, rate limiting, provider monitoring, or production-grade resilience.

The MVP goal is simple:

> Let users search real flights using a real flight data provider, include nearby origin airports, choose real destination airports, see actual flight offers/prices, compare results, and understand basic route reliability.

## Provider assumption

Use exactly one flight provider for the MVP.

Recommended provider for this plan:

- Skyscanner Travel APIs
  - Autosuggest API for place suggestions
  - Flights Live Prices API for flight search
  - Flights Indicative Prices API for "Anywhere" / exploratory search
  - Carriers API for carrier names and codes

Fallback provider:

- Duffel
  - Good for actual flight offer data
  - Simpler offer-request model
  - Weaker for "Anywhere" and broad exploratory search unless you build custom destination sampling

Do not build a multi-provider comparison engine in the MVP.

## Explicitly out of scope

- Booking
- Payments
- Passenger checkout
- Ticket issuing
- Refunds
- Cancellations
- Seat selection
- Baggage purchase
- User accounts
- Saved searches
- Price alerts
- Redis
- Queues
- Background jobs
- Search caching
- Rate limiting
- Advanced provider failover
- Admin panel
- Affiliate tracking
- SEO landing pages
- Mobile app
- Virtual interlining engine that creates new route combinations

## In scope

- Airport/city autocomplete
- Nearby origin airports
- Destination airport/city autocomplete
- One-way search
- Return search
- Adults passenger count
- Economy cabin by default
- Live flight results from one provider
- Result sorting
- Result filtering
- Carrier display
- Segment display
- Basic layover information
- Basic reliability labels
- "Anywhere" discovery using provider indicative/explore endpoint
- Flexible date search by making a small number of provider searches
- Demo disclaimer that booking is not available

## Tech stack

### App

- Next.js App Router
- TypeScript
- Tailwind CSS
- shadcn/ui
- React Hook Form
- Zod
- TanStack Query

### Backend

- Next.js Route Handlers
- TypeScript
- Server-only provider client
- Zod request validation

### Database

- Supabase Postgres
- PostGIS
- pg_trgm
- SQL migrations

### Deployment

- Vercel
- Supabase
- GitHub Actions

### Testing

- Vitest for unit tests
- React Testing Library for components
- Playwright for end-to-end tests
- MSW or fetch mocks for provider API tests

## Final project folder

```text
flight-demo-mvp/
  README.md
  package.json
  .env.example
  src/
    app/
      page.tsx
      results/[searchId]/page.tsx
      explore/page.tsx
      api/
        airports/search/route.ts
        airports/[iata]/nearby/route.ts
        flights/search/route.ts
        flights/search/[searchId]/route.ts
        explore/anywhere/route.ts
    components/
      search/
        AirportCombobox.tsx
        NearbyAirportsSelector.tsx
        FlightSearchForm.tsx
      results/
        FlightCard.tsx
        FlightFilters.tsx
        FlightSortTabs.tsx
        FlightDetailsDrawer.tsx
        ReliabilityBadge.tsx
      explore/
        DestinationCard.tsx
        ExploreSearchForm.tsx
      ui/
    server/
      db/
        supabaseAdmin.ts
        queries/
          airports.ts
          searches.ts
          flightOffers.ts
      flights/
        provider/
          skyscannerClient.ts
          skyscannerNormalize.ts
          types.ts
        reliability.ts
        searchService.ts
      airports/
        importAirports.ts
        nearbyAirports.ts
    lib/
      dates.ts
      duration.ts
      money.ts
      iata.ts
    tests/
      unit/
      integration/
      e2e/
  supabase/
    migrations/
      001_init.sql
  scripts/
    import-airports.ts
  docs/
    API_CONTRACTS.md
    PR_CYCLES.md
    TEST_PLAN.md
    ACCEPTANCE_CRITERIA.md
```

## MVP screens

### 1. Search page

URL:

```text
/
```

Contains:

- Origin input
- Nearby airports toggle
- Radius selector: 50 / 100 / 250 km
- Destination input
- "Anywhere" destination option
- One-way / return toggle
- Departure date
- Return date
- Adults
- Search button

### 2. Results page

URL:

```text
/results/[searchId]
```

Contains:

- Search summary
- Included origin airports
- Sort tabs: Best, Cheapest, Fastest
- Filters:
  - Stops
  - Airlines
  - Departure time
  - Arrival time
  - Max duration
  - Origin airport
- Flight cards
- Flight detail drawer
- Demo disclaimer

### 3. Explore page

URL:

```text
/explore
```

Contains:

- Origin selector
- Date / month selector
- Destination cards from provider indicative/explore data
- Clicking destination starts a normal live search

## Implementation order

1. Create app skeleton.
2. Add Supabase project.
3. Add database schema.
4. Import airports.
5. Build airport search endpoint.
6. Build nearby airports endpoint.
7. Build search form.
8. Build Skyscanner client.
9. Build search session creation.
10. Build live flight search endpoint.
11. Normalize provider results.
12. Persist search results.
13. Build results page.
14. Build sorting and filters.
15. Build flight details drawer.
16. Build reliability badge.
17. Build explore anywhere endpoint.
18. Build explore page.
19. Add tests.
20. Polish demo copy and edge cases.

## Definition of done

The demo is done when a user can:

- Type "Amsterdam" and select AMS.
- Enable nearby airports and see nearby origin options.
- Search AMS to BKK on a chosen date.
- See actual provider-sourced flights and prices.
- See carriers, duration, stops, layovers, and segments.
- Sort by cheapest, fastest, and best.
- Filter by stops and carrier.
- Open a result and inspect segment details.
- Search "Anywhere" from AMS and see provider-sourced destination prices.
- Understand that booking is not available.
