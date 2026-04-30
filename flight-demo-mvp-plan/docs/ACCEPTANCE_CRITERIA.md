# Acceptance Criteria

## Product acceptance

The MVP passes if:

- [ ] User can search real airports.
- [ ] User can include nearby origin airports.
- [ ] User can search a real origin/destination/date combination.
- [ ] User can see provider-sourced flights.
- [ ] User can see actual prices from the provider response.
- [ ] User can see carriers.
- [ ] User can see flight times.
- [ ] User can see stops and layovers.
- [ ] User can sort by cheapest.
- [ ] User can sort by fastest.
- [ ] User can sort by best.
- [ ] User can filter by carrier.
- [ ] User can filter by stops.
- [ ] User can inspect details for a flight.
- [ ] User can use "Anywhere" search if the selected provider supports it.
- [ ] User can clearly see that booking is not available.

## Technical acceptance

- [ ] No Redis.
- [ ] No queue.
- [ ] No background jobs.
- [ ] No search-result cache table.
- [ ] No rate-limiting middleware.
- [ ] No multi-provider aggregation.
- [ ] No booking tables.
- [ ] No payment tables.
- [ ] No auth requirement.
- [ ] All provider API calls happen server-side.
- [ ] Supabase stores search sessions and results.
- [ ] PostGIS powers nearby airports.
- [ ] Test suite passes.
- [ ] Build passes.
- [ ] Lint passes.

## Reliability acceptance

- [ ] Direct flights are labelled reliable.
- [ ] One-stop flights are labelled reliable/moderate depending on layover.
- [ ] Short layovers are flagged.
- [ ] Self-transfer warnings only appear if supported by provider data or clear segment logic.
- [ ] The app does not promise protection or booking guarantees.

## Demo acceptance

The demo script should work:

1. Search AMS to BKK.
2. Enable nearby airports.
3. Show real results.
4. Sort by cheapest.
5. Filter by carrier.
6. Open flight details.
7. Show that booking is not included.
8. Go to Explore.
9. Search AMS to Anywhere.
10. Pick a destination and launch search.
