import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AuthFormShell } from "./auth-form-shell";

jest.mock("@/shared/ui/dialog", () => ({
  DialogClose: ({ render }: { render: React.ReactNode }) => render,
}));

describe("AuthFormShell", () => {
  const onSubmitMock = jest.fn((e) => e.preventDefault());

  const setup = () => {
    const user = userEvent.setup();

    render(
      <AuthFormShell
        title="Login"
        submitLabel="Sign in"
        onSubmit={onSubmitMock}
        footer={<p>{"Don't have an account?"}</p>}
      >
        <input placeholder="Email" />
        <input placeholder="Password" />
      </AuthFormShell>,
    );

    return { user };
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should render title and logo", () => {
    setup();

    expect(screen.getByRole("heading", { name: "Login" })).toBeInTheDocument();

    expect(screen.getByText("AX")).toBeInTheDocument();
  });

  it("should render children and footer", () => {
    setup();

    expect(screen.getByPlaceholderText("Email")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Password")).toBeInTheDocument();

    expect(screen.getByText("Don't have an account?")).toBeInTheDocument();
  });

  it("should render submit button", () => {
    setup();

    expect(screen.getByRole("button", { name: "Sign in" })).toBeInTheDocument();
  });

  it("should call onSubmit when form is submitted", async () => {
    const { user } = setup();

    await user.click(screen.getByRole("button", { name: "Sign in" }));

    expect(onSubmitMock).toHaveBeenCalledTimes(1);
  });
});
