import { renderHook, act } from "@testing-library/react";
import { useAnimeCompleted } from "@/entities/anime";
import { createMockAnime } from "./anime.mock";
import { AnimeSearchResponse } from "@/entities/anime/model/types";
import { useCompletedColumn } from "./use-completed-column";

jest.mock("@/entities/anime");

const renderCompletedColumn = (
  data: AnimeSearchResponse["data"] | undefined,
) => {
  jest.mocked(useAnimeCompleted).mockReturnValue({
    data,
    isLoading: false,
  } as ReturnType<typeof useAnimeCompleted>);

  return renderHook(() => useCompletedColumn(true));
};

describe("useCompletedColumn", () => {
  it("should list all animes if no 18+", () => {
    const animeList = [
      createMockAnime({ mal_id: 1, title: "Anime 1" }),
      createMockAnime({ mal_id: 2, title: "Anime 2" }),
    ];

    const { result } = renderCompletedColumn(animeList);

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

    const { result } = renderCompletedColumn(animeList);

    expect(result.current.items).toEqual([
      expect.objectContaining({ id: 1, title: "Anime 1" }),
    ]);
    expect(result.current.isLoading).toBe(false);
  });

  it("should return [] if no value", () => {
    const animeList = undefined;

    const { result } = renderCompletedColumn(animeList);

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

    const { result } = renderCompletedColumn(animeList);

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

    const { result } = renderCompletedColumn(animeList);

    expect(result.current.items).toEqual([
      expect.objectContaining({ id: 1, title: "Anime 1" }),
    ]);
    expect(result.current.isLoading).toBe(false);
  });

  it("should be called after delay", () => {
    jest.useFakeTimers();
    jest.mocked(useAnimeCompleted).mockReturnValue({
      data: [],
      isLoading: false,
    } as unknown as ReturnType<typeof useAnimeCompleted>);

    const {} = renderHook(() => useCompletedColumn(true));
    expect(useAnimeCompleted).toHaveBeenLastCalledWith(false);

    act(() => {
      jest.advanceTimersByTime(1999);
    });

    expect(useAnimeCompleted).toHaveBeenLastCalledWith(false);

    act(() => {
      jest.advanceTimersByTime(2000);
    });
    expect(useAnimeCompleted).toHaveBeenLastCalledWith(true);
  });
});

afterEach(() => {
  jest.useRealTimers();
});
