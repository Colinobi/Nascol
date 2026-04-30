import { test } from "@playwright/test";

test("capture polished home and analytical results", async ({ page }) => {
  await page.viewportSize() || page.setViewportSize({ width: 1400, height: 900 });

  // Home page
  await page.goto("/");
  await page.waitForTimeout(500);
  await page.screenshot({ path: "screenshots/polish-01-home.png", fullPage: false });

  // Open passengers popover
  await page.locator("text=1 Passenger").click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: "screenshots/polish-02-passengers-empty.png", fullPage: false });

  // Add a child
  const addChildPlus = page.locator("button").filter({ has: page.locator("svg") }).filter({ hasText: "" }).nth(3);
  // Use a more specific selector: find row "Children" and click its + button
  const childrenRow = page.locator("div").filter({ hasText: /^Children2 – 11/ }).first();
  await childrenRow.locator("button").last().click();
  await page.waitForTimeout(200);
  await childrenRow.locator("button").last().click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: "screenshots/polish-03-passengers-with-children.png", fullPage: false });

  // Close
  await page.getByRole("button", { name: "Done" }).click();
  await page.waitForTimeout(300);

  // Open luggage popover
  await page.locator("button[title='Luggage']").click();
  await page.waitForTimeout(400);
  await page.screenshot({ path: "screenshots/polish-04-luggage.png", fullPage: false });
  await page.getByRole("button", { name: "Done" }).click();

  // Set flex on departure date
  await page.locator("text=Exact").first().click();
  await page.waitForTimeout(200);
  await page.screenshot({ path: "screenshots/polish-05-flex-options.png", fullPage: false });
});

test("capture full multi-origin + flex-date result page", async ({ page }) => {
  await page.goto("/");

  // Pick origin
  await page.locator("text=From").first().click();
  await page.getByPlaceholder("Search airports...").fill("AMS");
  await page.waitForTimeout(400);
  await page.getByText("Amsterdam Airport Schiphol").first().click();

  // Add nearby
  await page.getByText("Add nearby").click();
  await page.waitForTimeout(800);
  const nearbyButtons = page.locator("button").filter({ hasText: /^[A-Z]{3} ·/ });
  await nearbyButtons.nth(0).click();
  await page.getByRole("button", { name: "Done" }).click();

  // Pick destination
  await page.locator("text=To").first().click();
  await page.getByPlaceholder("Search airports...").fill("BKK");
  await page.waitForTimeout(400);
  await page.getByText("Suvarnabhumi Airport").first().click();

  // Pick dates
  const future = new Date();
  future.setDate(future.getDate() + 14);
  await page.locator('input[type="date"]').nth(0).fill(future.toISOString().split("T")[0]);
  const ret = new Date();
  ret.setDate(ret.getDate() + 21);
  await page.locator('input[type="date"]').nth(1).fill(ret.toISOString().split("T")[0]);

  // Set ±2 days flex on departure
  const flexSelect = page.locator("select").filter({ hasText: "Exact" }).first();
  await flexSelect.selectOption("2");
  await page.waitForTimeout(200);

  // Add a child
  await page.locator("text=1 Passenger").click();
  await page.waitForTimeout(200);
  const childrenRow = page.locator("div").filter({ hasText: /^Children2 – 11/ }).first();
  await childrenRow.locator("button").last().click();
  await page.getByRole("button", { name: "Done" }).click();

  // Add a checked bag
  await page.locator("button[title='Luggage']").click();
  const checkedRow = page.locator("div").filter({ hasText: /^Checked bag/ }).first();
  await checkedRow.locator("button").last().click();
  await page.getByRole("button", { name: "Done" }).click();

  await page.waitForTimeout(300);
  await page.screenshot({ path: "screenshots/polish-06-full-form.png", fullPage: false });

  // Submit
  await page.getByRole("button", { name: "Explore" }).click();
  await page.waitForURL(/\/results\//, { timeout: 10000 });
  await page.waitForTimeout(800);
  await page.screenshot({ path: "screenshots/polish-07-results-analytical.png", fullPage: true });

  // Click a different date in the calendar
  const dayButtons = page.locator("button").filter({ hasText: /^[A-Z][a-z]{2}\d/ });
  if (await dayButtons.count() > 1) {
    await dayButtons.nth(2).click();
    await page.waitForTimeout(400);
    await page.screenshot({ path: "screenshots/polish-08-results-other-date.png", fullPage: true });
  }
});
