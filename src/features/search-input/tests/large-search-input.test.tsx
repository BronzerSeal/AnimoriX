import { render, screen } from "@testing-library/react";
import { LargeSearchInput } from "../ui/large-search-input";
import userEvent from "@testing-library/user-event";
import { useRouter } from "next/navigation";

jest.mock("next/navigation", () => ({
  useRouter: jest.fn(),
}));

const setup = () => {
  const user = userEvent.setup();

  render(<LargeSearchInput />);

  const input = screen.getByPlaceholderText("Search...");

  return { user, input };
};

describe("LargeSearchInput", () => {
  const pushMock = jest.fn();

  it("should render the input with placeholder", () => {
    const { input } = setup();
    expect(input).toBeInTheDocument();
  });

  it("should redirect if user click Enter", async () => {
    (useRouter as jest.Mock).mockReturnValue({
      push: pushMock,
    });
    const { input, user } = setup();
    await user.type(input, "jojo{Enter}");

    expect(pushMock).toHaveBeenCalledWith("/browser?keyword=jojo");
    expect(input).toHaveValue("");
  });

  it("should be clean if user delete search value", async () => {
    const { input, user } = setup();
    await user.type(input, "jojo");
    await user.clear(input);

    expect(input).toHaveValue("");
  });
});
