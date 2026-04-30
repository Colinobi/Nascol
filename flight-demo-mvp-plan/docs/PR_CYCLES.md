# PR Cycles

Use small PRs. Each PR should be independently reviewable and demoable.

## PR 1 — Project foundation

### Scope

- Create Next.js app
- Add TypeScript
- Add Tailwind
- Add shadcn/ui
- Add ESLint/Prettier
- Add env validation
- Add base layout

### Checklist

- [ ] App boots locally
- [ ] Tailwind works
- [ ] shadcn/ui button renders
- [ ] `.env.example` exists
- [ ] CI runs lint and tests
- [ ] README has local setup

### Tests

- [ ] Basic smoke test for home page
- [ ] Env validation unit test

## PR 2 — Database schema

### Scope

- Add Supabase migration
- Add PostGIS
- Add airport/search/flight tables
- Add SQL functions for airport search and nearby airports

### Checklist

- [ ] Migration runs cleanly
- [ ] Tables are created
- [ ] Indexes are created
- [ ] `search_airports` function works
- [ ] `nearby_airports` function works

### Tests

- [ ] SQL migration test in local Supabase
- [ ] Unit test for DB query wrappers using mocked Supabase client

## PR 3 — Airport import

### Scope

- Add import script for OurAirports CSV
- Normalize airport fields
- Generate keywords
- Store PostGIS location

### Checklist

- [ ] Script imports commercial airports
- [ ] Airports with no IATA code are skipped
- [ ] `scheduled_service` is parsed correctly
- [ ] Keywords include IATA, airport name, city, and country
- [ ] AMS can be found after import

### Tests

- [ ] Unit test CSV parser
- [ ] Unit test airport row normalization
- [ ] Integration test import with small fixture CSV

## PR 4 — Airport UI and endpoints

### Scope

- `GET /api/airports/search`
- `GET /api/airports/:iata/nearby`
- Airport combobox
- Nearby airports selector

### Checklist

- [ ] Typing "Amsterdam" returns AMS
- [ ] Typing "AMS" returns AMS first
- [ ] Nearby toggle shows airports
- [ ] User can include/exclude nearby airports
- [ ] Radius selector works

### Tests

- [ ] API route tests
- [ ] Component test for airport combobox
- [ ] Playwright test for selecting origin and nearby airports

## PR 5 — Flight search form

### Scope

- Origin
- Destination
- Dates
- One-way/return
- Adults
- Submit validation

### Checklist

- [ ] Required fields show errors
- [ ] Return date only visible for return trip
- [ ] Departure date cannot be empty
- [ ] Submit payload matches API contract

### Tests

- [ ] Form validation tests
- [ ] Playwright test for filling form

## PR 6 — Provider client

### Scope

- Add Skyscanner client
- Add request builders
- Add response normalizer
- Add provider mocks for tests

### Checklist

- [ ] API key stays server-side only
- [ ] Request payload is valid
- [ ] Provider response is normalized
- [ ] Carriers map to readable names
- [ ] Segments map to internal format

### Tests

- [ ] Unit test request builder
- [ ] Unit test response normalizer with fixture
- [ ] Unit test carrier mapping

## PR 7 — Flight search endpoint

### Scope

- `POST /api/flights/search`
- Create search session
- Resolve nearby airports
- Call provider
- Store offers, segments, layovers
- Return results

### Checklist

- [ ] Valid search creates `search_sessions` row
- [ ] Selected origins stored
- [ ] Destination stored
- [ ] Flight offers stored
- [ ] Segments stored
- [ ] Failed provider call marks session as failed
- [ ] No retry logic, no queue, no cache

### Tests

- [ ] API test with mocked provider success
- [ ] API test with mocked provider failure
- [ ] Integration test writes search and offers to DB

## PR 8 — Results page

### Scope

- Results page
- Flight cards
- Sorting
- Filters
- Details drawer

### Checklist

- [ ] Results render
- [ ] Price is visible
- [ ] Carriers are visible
- [ ] Stops are visible
- [ ] Segment drawer opens
- [ ] Cheapest sort works
- [ ] Fastest sort works
- [ ] Carrier filter works
- [ ] Stops filter works

### Tests

- [ ] Component test for FlightCard
- [ ] Unit test sorting functions
- [ ] Unit test filter functions
- [ ] Playwright end-to-end search flow using mocked provider

## PR 9 — Reliability labels

### Scope

- Basic reliability scoring
- ReliabilityBadge
- Layover risk labels
- Self-transfer/separate-ticket warning if provider data indicates it

### Checklist

- [ ] Direct flights score high
- [ ] Multi-stop flights score lower
- [ ] Short layovers are flagged
- [ ] Warning copy is visible
- [ ] No fake guarantees

### Tests

- [ ] Unit tests for reliability score
- [ ] Component tests for badge states

## PR 10 — Explore Anywhere

### Scope

- `GET /api/explore/anywhere`
- Explore page
- Destination cards
- Click destination to run normal live search

### Checklist

- [ ] Origin can be selected
- [ ] Provider returns destination ideas
- [ ] Cards show price and destination
- [ ] Indicative prices are labelled as indicative
- [ ] Clicking destination starts live flight search

### Tests

- [ ] API test with mocked provider
- [ ] Component test for DestinationCard
- [ ] Playwright test for explore-to-results flow

## PR 11 — Demo polish

### Scope

- Loading states
- Empty states
- Error states
- Demo disclaimers
- README update
- Seed/test fixture data

### Checklist

- [ ] Loading skeletons
- [ ] Empty results message
- [ ] Provider failure message
- [ ] Booking unavailable disclaimer
- [ ] Final README has setup/demo instructions
- [ ] All acceptance criteria pass

### Tests

- [ ] Full Playwright happy path
- [ ] Full Playwright no results path
- [ ] Full Playwright provider error path
