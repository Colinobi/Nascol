import { test, expect, Page } from "@playwright/test";

async function selectFromCombobox(page: Page, label: "From" | "To", query: string, optionMatch: RegExp) {
  await page.locator(`text=${label}`).first().click();
  const input = page.getByPlaceholder("Search airports...");
  await input.waitFor({ state: "visible" });
  await input.fill(query);
  await page.waitForTimeout(400);
  await page.getByText(optionMatch).first().click();
}

async function setupSearchSession(page: Page, origins: string[] = ["AMS"]) {
  const response = await page.request.post("/api/flights/search", {
    data: {
      origins,
      destination: "BKK",
      departureDate: "2026-06-15",
      adults: 1,
    },
  });
  const data = await response.json();

  await page.goto("/");
  await page.evaluate((session: any) => {
    sessionStorage.setItem(`search-${session.searchId}`, JSON.stringify({
      id: session.searchId,
      query: {
        originIata: session.originIatas[0],
        originIatas: session.originIatas,
        destinationIata: "BKK",
        departureDate: "2026-06-15",
        adults: 1,
        cabin: "ECONOMY",
      },
      results: session.results,
      nearby: session.originIatas.slice(1),
      createdAt: new Date().toISOString(),
    }));
  }, { ...data, originIatas: origins });

  return data.searchId;
}

test.describe("Flight Search MVP", () => {
  test("home page renders Kiwi-style layout", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("h1")).toContainText("Fly for less");

    // Tab pills
    await expect(page.getByRole("button", { name: /Flights/ }).first()).toBeVisible();
    await expect(page.getByText("AI Mode")).toBeVisible();
    await expect(page.getByText("BETA")).toBeVisible();

    // Top dropdown row
    await expect(page.locator("select").filter({ hasText: "Return" })).toBeVisible();
    await expect(page.locator("select").filter({ hasText: "Economy" })).toBeVisible();
    await expect(page.getByRole("button", { name: /1 Passenger/ })).toBeVisible();
    await expect(page.locator("button[title='Luggage']")).toBeVisible();

    // Main row labels (look in <span> not <option>)
    await expect(page.locator("span").filter({ hasText: /^From$/ }).first()).toBeVisible();
    await expect(page.locator("span").filter({ hasText: /^To$/ }).first()).toBeVisible();
    await expect(page.locator("span").filter({ hasText: /^Departure$/ }).first()).toBeVisible();
    await expect(page.locator("span").filter({ hasText: /^Return$/ }).first()).toBeVisible();
    await expect(page.getByRole("button", { name: "Explore" })).toBeVisible();
  });

  test("airport autocomplete works", async ({ page }) => {
    await page.goto("/");
    await page.locator("text=From").first().click();
    const input = page.getByPlaceholder("Search airports...");
    await input.waitFor({ state: "visible" });
    await input.fill("Amsterdam");
    await page.waitForTimeout(500);
    await expect(page.getByText("Amsterdam Airport Schiphol").first()).toBeVisible();
  });

  test("nearby airports picker opens and lists airports with distance", async ({ page }) => {
    await page.goto("/");
    await selectFromCombobox(page, "From", "AMS", /Amsterdam Airport Schiphol/);

    // The chip should now be visible
    await expect(page.getByRole("button", { name: /Amsterdam/ })).toBeVisible();

    // Click "Add nearby"
    await page.getByText("Add nearby").click();
    await page.waitForTimeout(800);

    // Picker should show with header
    await expect(page.getByText(/Nearby airports from Amsterdam/)).toBeVisible();
    await expect(page.getByText(/Radius:/)).toBeVisible();

    // Should have at least one nearby airport listed
    const nearbyButtons = page.locator("button").filter({ hasText: /^[A-Z]{3} ·/ });
    await expect(nearbyButtons.first()).toBeVisible({ timeout: 5000 });
  });

  test("selecting nearby airports adds chips and reflects in results", async ({ page }) => {
    await page.goto("/");
    await selectFromCombobox(page, "From", "AMS", /Amsterdam Airport Schiphol/);

    // Open nearby picker
    await page.getByText("Add nearby").click();
    await page.waitForTimeout(800);

    // Select first two nearby
    const nearbyButtons = page.locator("button").filter({ hasText: /^[A-Z]{3} ·/ });
    await nearbyButtons.nth(0).click();
    await nearbyButtons.nth(1).click();

    // Capture which iatas were selected via the chip text (e.g. "RTM · Rotterdam")
    const firstText = await nearbyButtons.nth(0).textContent();
    const secondText = await nearbyButtons.nth(1).textContent();
    const firstIata = firstText?.match(/^([A-Z]{3})/)?.[1];
    const secondIata = secondText?.match(/^([A-Z]{3})/)?.[1];

    // Close picker
    await page.getByRole("button", { name: "Done" }).click();
    await page.waitForTimeout(300);

    // Chips should be visible inside From field
    if (firstIata) await expect(page.getByText(`+${firstIata}`)).toBeVisible();
    if (secondIata) await expect(page.getByText(`+${secondIata}`)).toBeVisible();

    // Pick destination
    await selectFromCombobox(page, "To", "BKK", /Suvarnabhumi Airport/);

    // Pick dates
    const future = new Date();
    future.setDate(future.getDate() + 14);
    await page.locator('input[type="date"]').nth(0).fill(future.toISOString().split("T")[0]);
    const ret = new Date();
    ret.setDate(ret.getDate() + 21);
    await page.locator('input[type="date"]').nth(1).fill(ret.toISOString().split("T")[0]);

    // Submit
    await page.getByRole("button", { name: "Explore" }).click();
    await page.waitForURL(/\/results\//, { timeout: 10000 });

    // Header breadcrumb shows origins
    await expect(page.getByText(/AMS/).first()).toBeVisible();
    await expect(page.locator("h1")).toContainText(/\d+ flights found/);

    // Multi-origin filter chip strip should be visible
    await expect(page.getByText(/^Origin:/)).toBeVisible();
    await expect(page.getByRole("button", { name: /^All \(\d+\)$/ })).toBeVisible();
    await expect(page.getByRole("button", { name: new RegExp(`^AMS \\(\\d+\\)$`) })).toBeVisible();
    if (firstIata) {
      await expect(page.getByRole("button", { name: new RegExp(`^${firstIata} \\(\\d+\\)$`) })).toBeVisible();
    }

    // Some flight card should have "Departs from" badge
    await expect(page.getByText(/Departs from/).first()).toBeVisible();

    // Click an origin chip and verify filtering — pick the first non-AMS chip
    if (firstIata) {
      const chip = page.getByRole("button", { name: new RegExp(`^${firstIata} \\(\\d+\\)$`) });
      await chip.click();
      await page.waitForTimeout(300);

      // All visible "Departs from" badges should mention firstIata
      const badges = page.getByText(/Departs from /);
      const count = await badges.count();
      for (let i = 0; i < count; i++) {
        await expect(badges.nth(i)).toContainText(firstIata);
      }
    }
  });

  test("complete single-origin search flow renders results", async ({ page }) => {
    await page.goto("/");
    await selectFromCombobox(page, "From", "AMS", /Amsterdam Airport Schiphol/);
    await selectFromCombobox(page, "To", "BKK", /Suvarnabhumi Airport/);

    const future = new Date();
    future.setDate(future.getDate() + 14);
    await page.locator('input[type="date"]').nth(0).fill(future.toISOString().split("T")[0]);
    const ret = new Date();
    ret.setDate(ret.getDate() + 21);
    await page.locator('input[type="date"]').nth(1).fill(ret.toISOString().split("T")[0]);

    await page.getByRole("button", { name: "Explore" }).click();
    await page.waitForURL(/\/results\//, { timeout: 10000 });

    await expect(page.locator("h1")).toContainText(/\d+ flights found/);
    await expect(page.getByText(/Demo:/i)).toBeVisible();
    await expect(page.getByRole("button", { name: /^Best/ })).toBeVisible();
    await expect(page.getByRole("button", { name: /^Cheapest/ })).toBeVisible();
    await expect(page.getByRole("button", { name: /^Fastest/ })).toBeVisible();
    await expect(page.locator("text=/\\$\\d+/").first()).toBeVisible();

    // Single-origin: no origin filter chip strip
    await expect(page.getByText(/^Origin:/)).toHaveCount(0);
  });

  test("sorting tabs change selection", async ({ page }) => {
    const searchId = await setupSearchSession(page);
    await page.goto(`/results/${searchId}`);

    const cheapestTab = page.getByRole("button", { name: /^Cheapest/ });
    await cheapestTab.click();
    await expect(cheapestTab).toHaveClass(/border-emerald-600/);

    const fastestTab = page.getByRole("button", { name: /^Fastest/ });
    await fastestTab.click();
    await expect(fastestTab).toHaveClass(/border-emerald-600/);
  });

  test("flight card expands to show details", async ({ page }) => {
    const searchId = await setupSearchSession(page);
    await page.goto(`/results/${searchId}`);

    // The card's main expandable button has "Details" text inside
    const detailsButton = page.locator("button").filter({ hasText: "Details" }).first();
    await detailsButton.click();
    await page.waitForTimeout(300);
    // Expanded panel includes the "Book (demo)" button + segment list
    await expect(page.getByRole("button", { name: /Book \(demo\)/ })).toBeVisible();
  });

  test("explore page loads and shows destinations", async ({ page }) => {
    await page.goto("/explore");
    await expect(page.locator("h1")).toContainText("Explore");

    // Explore page still uses the legacy AirportCombobox
    await page.locator("button").filter({ hasText: "Departure city" }).click();
    const input = page.getByPlaceholder("Search airports...");
    await input.waitFor({ state: "visible" });
    await input.fill("AMS");
    await page.waitForTimeout(500);
    await page.getByText("Amsterdam Airport Schiphol").first().click();

    const future = new Date();
    future.setDate(future.getDate() + 14);
    await page.locator('input[type="date"]').fill(future.toISOString().split("T")[0]);

    await page.getByRole("button", { name: /^Explore$/ }).click();
    const cards = page.locator("button").filter({ hasText: /View flights/ });
    await expect(cards.first()).toBeVisible({ timeout: 10000 });
  });

  test("trip type toggle hides return date field", async ({ page }) => {
    await page.goto("/");

    // Initially in "Return" mode (round-trip): two date inputs
    let dateInputs = page.locator('input[type="date"]');
    await expect(dateInputs).toHaveCount(2);

    // Switch to one-way
    await page.locator("select").filter({ hasText: "Return" }).selectOption("oneway");
    dateInputs = page.locator('input[type="date"]');
    await expect(dateInputs).toHaveCount(1);
  });

  test("filters work on results page", async ({ page }) => {
    const searchId = await setupSearchSession(page);
    await page.goto(`/results/${searchId}`);

    await expect(page.getByRole("heading", { name: "Stops" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Airlines" })).toBeVisible();
  });

  test("passengers popover: add children with ages and infants", async ({ page }) => {
    await page.goto("/");

    // Open popover
    await page.getByRole("button", { name: /1 Passenger/ }).click();

    // Adults row visible
    await expect(page.getByText("Adults", { exact: true })).toBeVisible();
    await expect(page.getByText("12+")).toBeVisible();

    // Add a child via the Children row's plus
    const childrenRow = page.locator("div").filter({ hasText: /^Children2 – 11/ }).first();
    await childrenRow.locator("button").last().click();

    // Child age selector appears
    await expect(page.getByText("Child 1")).toBeVisible();
    await page.locator("select").filter({ hasText: "Age 8" }).selectOption("4");

    // Infants row
    await expect(page.getByText(/Infants/)).toBeVisible();

    // Done — button text in top row should now read "2 Passengers" (1 adult + 1 child)
    await page.getByRole("button", { name: "Done" }).click();
    await expect(page.getByRole("button", { name: /2 Passengers/ })).toBeVisible();
  });

  test("luggage popover: increment cabin and checked bags", async ({ page }) => {
    await page.goto("/");

    await page.locator("button[title='Luggage']").click();

    await expect(page.getByText("Cabin bag")).toBeVisible();
    await expect(page.getByText("Checked bag")).toBeVisible();

    // Add a checked bag
    const checkedRow = page.locator("div").filter({ hasText: /^Checked bag/ }).first();
    await checkedRow.locator("button").last().click();

    await page.getByRole("button", { name: "Done" }).click();

    // Luggage button should now show 1 cabin + 1 checked
    const lugBtn = page.locator("button[title='Luggage']");
    await expect(lugBtn).toContainText("1");
  });

  test("flexible dates dropdown sets flex level", async ({ page }) => {
    await page.goto("/");

    // Default is "Exact"
    const flexSelect = page.locator("select").filter({ hasText: "Exact" }).first();
    await expect(flexSelect).toBeVisible();

    // Switch to ±2 days
    await flexSelect.selectOption("2");
    await expect(flexSelect).toHaveValue("2");
  });

  test("price calendar appears on results when flex dates are used", async ({ page }) => {
    // Make a flex-date search via API
    const response = await page.request.post("/api/flights/search", {
      data: {
        origins: ["AMS"],
        destination: "BKK",
        departureDate: "2026-06-15",
        departureFlex: 2,
        adults: 1,
      },
    });
    const data = await response.json();

    expect(data.priceCalendar).toBeDefined();
    expect(data.priceCalendar.length).toBe(5); // ±2 = 5 days

    await page.goto("/");
    await page.evaluate((session: any) => {
      sessionStorage.setItem(`search-${session.searchId}`, JSON.stringify({
        id: session.searchId,
        query: {
          originIata: "AMS",
          originIatas: ["AMS"],
          destinationIata: "BKK",
          departureDate: "2026-06-15",
          departureFlex: 2,
          adults: 1,
          cabin: "ECONOMY",
        },
        results: session.results,
        priceCalendar: session.priceCalendar,
        nearby: [],
        createdAt: new Date().toISOString(),
      }));
    }, data);

    await page.goto(`/results/${data.searchId}`);

    // Price calendar shows
    await expect(page.getByText("Cheapest dates")).toBeVisible();
    await expect(page.getByText("Click a day to see those flights")).toBeVisible();

    // The price calendar contains 5 buttons each showing a day-of-week + day-num + month
    // Use the calendar container scope to avoid matching unrelated buttons.
    const calendar = page.locator("div").filter({ hasText: "Cheapest dates" }).first();
    const dayButtons = calendar.locator("button");
    expect(await dayButtons.count()).toBeGreaterThanOrEqual(5);
  });

  test("results page shows analytical stats grid", async ({ page }) => {
    const searchId = await setupSearchSession(page);
    await page.goto(`/results/${searchId}`);

    // Stat labels (visually uppercase via CSS, DOM text is title-case)
    await expect(page.getByText("Cheapest", { exact: true }).first()).toBeVisible();
    await expect(page.getByText("Shortest", { exact: true })).toBeVisible();
    await expect(page.getByText("Nonstop", { exact: true }).first()).toBeVisible();
    await expect(page.getByText("Airlines", { exact: true }).first()).toBeVisible();
    // And the data: e.g. "of 10 (XX%)" string is unique to the Nonstop card
    await expect(page.getByText(/of \d+ \(\d+%\)/)).toBeVisible();
  });

  test("origin filter chip filters cards by origin", async ({ page }) => {
    const searchId = await setupSearchSession(page, ["AMS", "RTM"]);
    await page.goto(`/results/${searchId}`);

    await expect(page.getByText(/^Origin:/)).toBeVisible();

    // Click RTM chip
    const rtmChip = page.getByRole("button", { name: /^RTM \(\d+\)$/ });
    await rtmChip.click();
    await page.waitForTimeout(300);

    // Every visible "Departs from" badge should be RTM
    const badges = page.getByText(/Departs from /);
    const count = await badges.count();
    expect(count).toBeGreaterThan(0);
    for (let i = 0; i < count; i++) {
      await expect(badges.nth(i)).toContainText("RTM");
    }
  });
});
