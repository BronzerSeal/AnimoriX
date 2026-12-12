import { renderHook } from "@testing-library/react";
import { useNowSeasons } from "@/entities/anime";
import { createMockAnime } from "./anime.mock";
import { SeasonNowResponse } from "@/entities/anime/model/types";
import { useNowReleasesColumn } from "./use-now-releases-column";

jest.mock("@/entities/anime");

const renderReleasesColumn = (data: SeasonNowResponse["data"] | undefined) => {
  jest.mocked(useNowSeasons).mockReturnValue({
    data: data ? { data } : undefined,
    isLoading: false,
  } as ReturnType<typeof useNowSeasons>);

  return renderHook(() => useNowReleasesColumn());
};

describe("useReleasesColumn", () => {
  it("should list all animes if no 18+", () => {
    const animeList = [
      createMockAnime({ mal_id: 1, title: "Anime 1" }),
      createMockAnime({ mal_id: 2, title: "Anime 2" }),
    ];

    const { result } = renderReleasesColumn(animeList);

    expect(result.current.items).toEqual([
      expect.objectContaining({ id: 1, title: "Anime 1" }),
      expect.objectContaining({ id: 2, title: "Anime 2" }),
    ]);
    expect(result.current.isLoading).toBe(false);
  });

  it("should not list 18+ animes", () => {
    const animeList = [
      createMockAnime({ mal_id: 1, title: "Anime 1" }),
      createMockAnime({ mal_id: 2, title: "Anime 2", rating: "Rx - Hentai" }),
    ];

    const { result } = renderReleasesColumn(animeList);

    expect(result.current.items).toEqual([
      expect.objectContaining({ id: 1, title: "Anime 1" }),
    ]);
    expect(result.current.isLoading).toBe(false);
  });

  it("should return [] if no value", () => {
    const animeList = undefined;

    const { result } = renderReleasesColumn(animeList);

    expect(result.current.items).toEqual([]);
    expect(result.current.isLoading).toBe(false);
  });

  it("should keep first 6 animes", () => {
    const animeList = [
      createMockAnime({ mal_id: 1, title: "Anime 1" }),
      createMockAnime({ mal_id: 2, title: "Anime 2" }),
      createMockAnime({ mal_id: 3, title: "Anime 3" }),
      createMockAnime({ mal_id: 4, title: "Anime 4" }),
      createMockAnime({ mal_id: 5, title: "Anime 5" }),
      createMockAnime({ mal_id: 6, title: "Anime 6" }),
      createMockAnime({ mal_id: 7, title: "Anime 7" }),
    ];

    const { result } = renderReleasesColumn(animeList);

    expect(result.current.items).toHaveLength(6);
    expect(result.current.items[5]).toEqual(
      expect.objectContaining({ id: 6, title: "Anime 6" }),
    );
    expect(result.current.isLoading).toBe(false);
  });

  it("should delete all repetitions", () => {
    const animeList = [
      createMockAnime({ mal_id: 1, title: "Anime 1" }),
      createMockAnime({ mal_id: 1, title: "Anime 1" }),
    ];

    const { result } = renderReleasesColumn(animeList);

    expect(result.current.items).toEqual([
      expect.objectContaining({ id: 1, title: "Anime 1" }),
    ]);
    expect(result.current.isLoading).toBe(false);
  });
});
