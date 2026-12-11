import { test, expect, type Page } from "@playwright/test";

test.describe("anime bookmark", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("http://localhost:3000/home");
    await page
      .getByTestId("auth-modal-trigger")
      .filter({ visible: true })
      .click();

    await page.getByPlaceholder("Email").fill("test@example.com");
    await page.getByPlaceholder("Password").fill("123456");

    await page.getByRole("button", { name: /sign in/i }).click();
  });

  test("should successfully add to bookmarks", async ({ page }) => {
    await page.getByTestId("bookmark-anime-btn").first().click();
    await expect(page.getByTestId("already-booked")).toBeVisible();

    //if note added at user page
    await page.getByTestId("user-menu").filter({ visible: true }).click();
    await page.getByText("Profile Page").click();
    await expect(
      page.getByText("add Attack on Titan to bookmark"),
    ).toBeVisible();

    //remove from bookmarks
    await page.getByTestId("header-animorix").click();
    await page.getByTestId("bookmark-anime-btn").first().click();
    await expect(page.getByTestId("not-booked").first()).toBeVisible();
  });
});
