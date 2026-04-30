import { test } from "@playwright/test";

test("capture screenshots of all pages", async ({ page }) => {
  // Home page
  await page.goto("/");
  await page.screenshot({ path: "screenshots/01-home.png", fullPage: true });

  // Round-trip mode
  await page.getByText("Round-trip").click();
  await page.screenshot({ path: "screenshots/02-roundtrip.png", fullPage: true });
  await page.getByText("One-way").click();

  // Open airport combobox
  await page.locator("button").filter({ hasText: "Departure city" }).click();
  await page.getByPlaceholder("Search airports...").fill("Amsterdam");
  await page.waitForTimeout(500);
  await page.screenshot({ path: "screenshots/03-airport-search.png", fullPage: true });

  // Select airports and search
  await page.getByText("Amsterdam Airport Schiphol").click();
  await page.locator("button").filter({ hasText: "Arrival city" }).click();
  await page.getByPlaceholder("Search airports...").fill("Bangkok");
  await page.waitForTimeout(500);
  await page.getByText("Suvarnabhumi Airport").click();

  const futureDate = new Date();
  futureDate.setDate(futureDate.getDate() + 14);
  await page.locator('input[type="date"]').first().fill(futureDate.toISOString().split("T")[0]);

  await page.screenshot({ path: "screenshots/04-form-filled.png", fullPage: true });

  // Results page
  await page.getByRole("button", { name: /Search flights/i }).click();
  await page.waitForURL(/\/results\//);
  await page.waitForTimeout(500);
  await page.screenshot({ path: "screenshots/05-results.png", fullPage: true });

  // Sort by cheapest
  await page.getByRole("button", { name: /^Cheapest$/ }).click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: "screenshots/06-results-cheapest.png", fullPage: true });

  // Expand a flight card
  const firstCard = page.locator("button").filter({ hasText: /\$\d+/ }).first();
  await firstCard.click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: "screenshots/07-flight-details.png", fullPage: true });

  // Explore page
  await page.goto("/explore");
  await page.screenshot({ path: "screenshots/08-explore-empty.png", fullPage: true });

  // Fill explore and search
  await page.locator("button").filter({ hasText: "Departure city" }).click();
  await page.getByPlaceholder("Search airports...").fill("AMS");
  await page.waitForTimeout(500);
  await page.getByText("Amsterdam Airport Schiphol").click();
  await page.locator('input[type="date"]').fill(futureDate.toISOString().split("T")[0]);
  await page.getByRole("button", { name: /^Explore$/ }).click();
  await page.waitForTimeout(2000);
  await page.screenshot({ path: "screenshots/09-explore-results.png", fullPage: true });
});
