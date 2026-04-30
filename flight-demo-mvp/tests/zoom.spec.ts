import { test } from "@playwright/test";

test.use({ viewport: { width: 1400, height: 900 } });

test("zoomed home and result top", async ({ page }) => {
  await page.goto("/");
  await page.waitForTimeout(500);
  await page.screenshot({ path: "screenshots/zoom-01-home.png", clip: { x: 0, y: 0, width: 1400, height: 900 } });

  // Open passengers
  await page.locator("text=1 Passenger").click();
  await page.waitForTimeout(300);
  // Add 2 children
  const childrenRow = page.locator("div").filter({ hasText: /^Children2 – 11/ }).first();
  await childrenRow.locator("button").last().click();
  await page.waitForTimeout(150);
  await childrenRow.locator("button").last().click();
  await page.waitForTimeout(150);
  await page.screenshot({ path: "screenshots/zoom-02-passengers.png", clip: { x: 0, y: 0, width: 1400, height: 900 } });
  await page.getByRole("button", { name: "Done" }).click();

  // Open luggage
  await page.locator("button[title='Luggage']").click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: "screenshots/zoom-03-luggage.png", clip: { x: 0, y: 0, width: 1400, height: 900 } });
  await page.getByRole("button", { name: "Done" }).click();

  // Build and search
  await page.locator("text=From").first().click();
  await page.getByPlaceholder("Search airports...").fill("AMS");
  await page.waitForTimeout(400);
  await page.getByText("Amsterdam Airport Schiphol").first().click();

  await page.locator("text=To").first().click();
  await page.getByPlaceholder("Search airports...").fill("BKK");
  await page.waitForTimeout(400);
  await page.getByText("Suvarnabhumi Airport").first().click();

  const future = new Date();
  future.setDate(future.getDate() + 14);
  await page.locator('input[type="date"]').nth(0).fill(future.toISOString().split("T")[0]);
  const ret = new Date();
  ret.setDate(ret.getDate() + 21);
  await page.locator('input[type="date"]').nth(1).fill(ret.toISOString().split("T")[0]);

  // Set ±3 days flex on departure
  const flexSelect = page.locator("select").filter({ hasText: "Exact" }).first();
  await flexSelect.selectOption("3");

  await page.getByRole("button", { name: "Explore" }).click();
  await page.waitForURL(/\/results\//, { timeout: 10000 });
  await page.waitForTimeout(800);

  // Top of results
  await page.screenshot({ path: "screenshots/zoom-04-results-top.png", clip: { x: 0, y: 0, width: 1400, height: 900 } });
});
