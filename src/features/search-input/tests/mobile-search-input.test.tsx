import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useRouter } from "next/navigation";
import MobileSearchInput from "../ui/mobile-search-input";

jest.mock("next/navigation", () => ({
  useRouter: jest.fn(),
}));

jest.mock("@/shared/ui/aceternity", () => ({
  PlaceholdersAndVanishInput: ({
    onSubmit,
    onChange,
  }: {
    onSubmit: (value: string) => void;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  }) => (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const input = e.currentTarget.querySelector("input");
        onSubmit(input?.value ?? "");
      }}
    >
      <input data-testid="placeholders-and-vanish-input" onChange={onChange} />
      <button type="submit" data-testid="send-placeholders-and-vanish-input">
        Search
      </button>
    </form>
  ),
}));

const setup = async () => {
  const user = userEvent.setup();

  render(<MobileSearchInput />);

  const popoverTrigger = screen.getByTestId("mobile-search-popover");
  await user.click(popoverTrigger);

  return { user };
};

describe("MobileSearchInput", () => {
  const pushMock = jest.fn();
  it("should be seen when user click on popover", async () => {
    await setup();

    expect(
      await screen.findByTestId("placeholders-and-vanish-input"),
    ).toBeInTheDocument();
  });

  it("should redirect if user submit search", async () => {
    (useRouter as jest.Mock).mockReturnValue({
      push: pushMock,
    });
    const { user } = await setup();

    const input = await screen.findByTestId("placeholders-and-vanish-input");
    await user.type(input, "jojo");

    const submitBtn = screen.getByTestId("send-placeholders-and-vanish-input");
    await user.click(submitBtn);

    expect(pushMock).toHaveBeenCalledWith("/browser?keyword=jojo");
    expect(input).toBeInTheDocument();
  });
});
