# Test Plan

## Unit tests

Use Vitest.

### Airport parsing

- [ ] Parses OurAirports CSV row
- [ ] Skips rows without IATA code
- [ ] Skips non-commercial airports
- [ ] Converts scheduled_service "yes" to true
- [ ] Builds search keywords
- [ ] Creates valid latitude/longitude values

### Validation

- [ ] Rejects invalid IATA codes
- [ ] Rejects past departure date
- [ ] Rejects return date before departure date
- [ ] Rejects adults below 1
- [ ] Rejects unsupported cabin class
- [ ] Rejects unsupported nearby radius

### Provider request builder

- [ ] Builds one-way request
- [ ] Builds return request
- [ ] Includes nearby-origin setting if supported
- [ ] Includes currency
- [ ] Includes market
- [ ] Includes locale
- [ ] Includes adults

### Provider normalizer

- [ ] Converts provider price to number
- [ ] Extracts carriers
- [ ] Extracts segments
- [ ] Calculates total duration
- [ ] Calculates stops
- [ ] Handles missing carrier name gracefully
- [ ] Handles no results

### Sorting and filters

- [ ] Sort cheapest
- [ ] Sort fastest
- [ ] Sort best
- [ ] Filter by carrier
- [ ] Filter by max stops
- [ ] Filter by origin airport
- [ ] Filter by max duration

### Reliability

- [ ] Direct flight gets high score
- [ ] One-stop flight gets lower score
- [ ] Two-stop flight gets lower score
- [ ] Short layover is risky
- [ ] Very long layover is not risky
- [ ] Score is clamped between 0 and 100

## Integration tests

Use mocked provider API responses.

- [ ] Airport search endpoint returns AMS for "Amsterdam"
- [ ] Nearby endpoint returns airports within radius
- [ ] Flight search creates search session
- [ ] Flight search stores origins
- [ ] Flight search stores destination
- [ ] Flight search stores offers
- [ ] Flight search stores segments
- [ ] Flight search stores layovers
- [ ] Provider failure marks search failed
- [ ] Results endpoint returns stored results

## E2E tests

Use Playwright.

### Happy path: exact destination

- [ ] Open homepage
- [ ] Search origin "Amsterdam"
- [ ] Select AMS
- [ ] Enable nearby airports
- [ ] Select BKK as destination
- [ ] Select departure date
- [ ] Submit search
- [ ] Results page loads
- [ ] At least one flight card appears
- [ ] Sort cheapest
- [ ] Filter direct only or max stops
- [ ] Open flight details drawer
- [ ] Segment details are visible

### Happy path: explore anywhere

- [ ] Open explore page
- [ ] Select AMS
- [ ] Select date/month
- [ ] Destination cards appear
- [ ] Click destination
- [ ] Live search starts
- [ ] Results page loads

### Empty state

- [ ] Mock provider with no results
- [ ] User sees helpful no-results message
- [ ] User can modify search

### Failure state

- [ ] Mock provider error
- [ ] User sees provider failure message
- [ ] User can go back and retry manually

## Manual QA checklist

- [ ] Works on desktop
- [ ] Works on mobile
- [ ] No booking buttons
- [ ] No payment UI
- [ ] API keys are not exposed in browser
- [ ] Demo disclaimer is visible on results
- [ ] Indicative prices are clearly labelled
- [ ] Dates and times display consistently
- [ ] Currency formatting works for EUR
