import userEvent from "@testing-library/user-event";
import BookmarkAnimeBtn from "./bookmark-anime-btn";
import { render, screen } from "@testing-library/react";
import { toast } from "sonner";
import { useSession } from "next-auth/react";
import { useBookmarks } from "@/entities/user/queries/queries";
import { UseToggleBookmark } from "../queries/queries";

jest.mock("next-auth/react", () => ({
  useSession: jest.fn(() => ({ data: null, status: "unauthenticated" })),
}));

jest.mock("@/entities/user/queries/queries", () => ({
  useBookmarks: jest.fn(() => ({ data: undefined })),
}));

jest.mock("../queries/queries", () => ({
  UseToggleBookmark: jest.fn(() => ({ mutate: jest.fn() })),
}));

jest.mock("sonner", () => ({
  toast: {
    error: jest.fn(),
  },
}));

const setup = () => {
  const user = userEvent.setup();

  render(<BookmarkAnimeBtn animeId={1} animeName="Jojo" />);

  const btn = screen.getByRole("button");

  return { user, btn };
};

beforeEach(() => {
  jest.clearAllMocks();
});

describe("bookmarkAnimeBtn", () => {
  const mutateMock = jest.fn();
  it("should be rendered at initial condition", () => {
    const { btn } = setup();
    expect(btn).toBeInTheDocument();
    expect(screen.getByTestId("not-booked")).toBeInTheDocument();
  });

  it("should show toast error if user unauthorized", async () => {
    const { btn, user } = setup();
    await user.click(btn);

    expect(toast.error).toHaveBeenCalledWith("Please log in to add bookmarks");
    expect(screen.getByTestId("not-booked")).toBeInTheDocument();
  });

  it("should successfully add to booked if authorized", async () => {
    jest.mocked(useSession).mockReturnValue({
      data: {
        expires: "2026-12-09T10:24:20.308Z",
        user: {
          email: "a@gmail.com",
          id: "cmv",
          provider: "credentials",
        },
      },
      status: "authenticated",
      update: jest.fn(),
    } as ReturnType<typeof useSession>);

    jest.mocked(useBookmarks).mockReturnValue({
      data: [],
    } as unknown as ReturnType<typeof useBookmarks>);

    jest.mocked(UseToggleBookmark).mockReturnValue({
      mutate: mutateMock,
    } as unknown as ReturnType<typeof UseToggleBookmark>);

    const { btn, user } = setup();

    await user.click(btn);

    expect(mutateMock).toHaveBeenCalledWith({
      userId: "cmv",
      animeId: 1,
      animeName: "Jojo",
    });
  });

  it("should successfully delete from bookmark", async () => {
    jest.mocked(useSession).mockReturnValue({
      data: {
        expires: "2026-12-09T10:24:20.308Z",
        user: {
          email: "a@gmail.com",
          id: "cmv",
          provider: "credentials",
        },
      },
      status: "authenticated",
      update: jest.fn(),
    } as ReturnType<typeof useSession>);

    jest.mocked(useBookmarks).mockReturnValue({
      data: [
        {
          animeId: 1,
          animeName: "Jojo",
          createdAt: new Date(),
          id: "1",
          userId: "cmv",
        },
      ],
    } as unknown as ReturnType<typeof useBookmarks>);

    jest.mocked(UseToggleBookmark).mockReturnValue({
      mutate: mutateMock,
    } as unknown as ReturnType<typeof UseToggleBookmark>);

    const { btn, user } = setup();

    await user.click(btn);

    expect(mutateMock).toHaveBeenCalledWith({
      userId: "cmv",
      animeId: 1,
      animeName: "Jojo",
    });

    expect(screen.getByTestId("already-booked")).toBeInTheDocument();
  });
});
