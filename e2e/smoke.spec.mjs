import { test, expect } from "@playwright/test";

test("landing page shows the headline and call to action", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Your career");
  await expect(page.getByRole("link", { name: /get started/i }).first()).toBeVisible();
});

test("theme switch toggles dark mode and remembers it", async ({ page }) => {
  await page.goto("/");
  const html = page.locator("html");
  await expect(html).not.toHaveClass(/dark/);

  await page.getByRole("button", { name: /switch to dark mode/i }).click();
  await expect(html).toHaveClass(/dark/);

  await page.reload();
  await expect(html).toHaveClass(/dark/);
});

test("unknown pages show the 404 page", async ({ page }) => {
  const response = await page.goto("/this-page-does-not-exist");
  expect(response?.status()).toBe(404);
  await expect(page.getByText("This page took a different career path")).toBeVisible();
});

test("signed-out visitors are sent to sign in from a protected page", async ({ page }) => {
  await page.goto("/overview");
  await page.waitForURL(/sign-in|accounts\./, { timeout: 15_000 });
});
