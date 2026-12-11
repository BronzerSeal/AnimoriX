import { test, expect, type Page } from "@playwright/test";

test.describe("anime search", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("http://localhost:3000/home");
  });

  const searchAnime = async (page: Page, query: string) => {
    const searchInput = page
      .getByTestId("placeholders-and-vanish-input")
      .filter({ visible: true });

    await searchInput.fill(query);
    await searchInput.press("Enter");
  };

  test("should show error page if no anime found", async ({ page }) => {
    await searchAnime(page, "qq");

    await expect(
      page.getByRole("heading", { name: "Oops! No anime found" }),
    ).toBeVisible();
  });

  test("should show animes", async ({ page }) => {
    await searchAnime(page, "Jojo");

    await expect(page.getByText("Browser")).toBeVisible();
  });
});
