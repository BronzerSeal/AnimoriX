import { test, expect, type Page } from "@playwright/test";

const animeFixture = {
  mal_id: 12345,
  title: "JoJo no Kimyou na Bouken",
  title_english: "JoJo's Bizarre Adventure",
  synopsis: "A stable anime fixture for end-to-end search tests.",
  images: {
    jpg: {
      image_url: "https://example.com/jojo.jpg",
      large_image_url: "https://example.com/jojo-large.jpg",
    },
  },
  rating: "PG-13 - Teens 13 or older",
  year: 2012,
  genres: [{ name: "Action" }],
  type: "TV",
  score: 8.5,
};

const mockAnimeSearchApi = async (page: Page) => {
  await page.route("**/v1/anime**", async (route) => {
    const requestUrl = new URL(route.request().url());
    const query = requestUrl.searchParams.get("q");

    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        data: query === "qq" ? [] : [animeFixture],
        pagination: { has_next_page: false },
      }),
    });
  });
};

test.describe("anime search", () => {
  test.beforeEach(async ({ page }) => {
    await mockAnimeSearchApi(page);
    await page.goto("/home");
  });

  const searchAnime = async (page: Page, query: string) => {
    const searchInput = page
      .getByTestId("placeholders-and-vanish-input")
      .filter({ visible: true });

    await searchInput.fill(query);
    await page
      .getByTestId("send-placeholders-and-vanish-input")
      .filter({ visible: true })
      .click();

    await expect(page).toHaveURL(
      new RegExp(`/browser\\?keyword=${encodeURIComponent(query)}`),
    );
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
