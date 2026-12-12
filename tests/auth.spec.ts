import { test, expect } from "@playwright/test";

test.describe("auth e2e tests", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/home");
    await page
      .getByTestId("auth-modal-trigger")
      .filter({ visible: true })
      .click();
  });

  test("authorization", async ({ page }) => {
    await page.getByPlaceholder("Email").fill("test@example.com");
    await page.getByPlaceholder("Password").fill("123456");

    await page.getByRole("button", { name: /sign in/i }).click();
    await expect(page.getByText("Login successful!")).toBeVisible({
      timeout: 10000,
    });
  });

  test("authorization error", async ({ page }) => {
    await page.getByPlaceholder("Email").fill("test@example.com");
    await page.getByPlaceholder("Password").fill("12345678");

    await page.getByRole("button", { name: /sign in/i }).click();
    await expect(page.getByText("Incorrect login or password")).toBeVisible();
  });

  test("log out", async ({ page }) => {
    await page.getByPlaceholder("Email").fill("test@example.com");
    await page.getByPlaceholder("Password").fill("123456");

    await page.getByRole("button", { name: /sign in/i }).click();

    await page.getByTestId("user-menu").filter({ visible: true }).click();

    await page.getByTestId("sign out").click();

    await expect(
      page.getByTestId("auth-modal-trigger").filter({ visible: true }),
    ).toBeVisible();
  });
});
