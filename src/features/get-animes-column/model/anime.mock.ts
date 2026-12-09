import type { AnimeSearchResponse } from "@/entities/anime/model/types";

type AnimeSearchItem = NonNullable<AnimeSearchResponse["data"]>[number];

export const createMockAnime = (
  overrides: Partial<AnimeSearchItem> = {},
): AnimeSearchItem => ({
  mal_id: 1,
  title: "Mock Anime",
  title_english: null,
  synopsis: null,
  images: {
    jpg: {
      image_url: null,
      large_image_url: null,
    },
  },
  rating: null,
  year: null,
  genres: [],
  type: "TV",
  score: null,
  ...overrides,
});