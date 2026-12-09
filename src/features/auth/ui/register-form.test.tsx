import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { RegisterForm } from "./register-form";
import { registerUser } from "../model/actions/register";
import { toast } from "sonner";

import type { ReactNode, FormEvent } from "react";

jest.mock("next-intl", () => ({
  useTranslations: () => (key: string) => key,
}));

jest.mock("../model/actions/register", () => ({
  registerUser: jest.fn(),
}));

jest.mock("sonner", () => ({
  toast: {
    success: jest.fn(),
  },
}));

jest.mock("./auth-form-shell", () => ({
  AuthFormShell: ({
    children,
    title,
    submitLabel,
    footer,
    onSubmit,
  }: {
    children: ReactNode;
    title: string;
    submitLabel: string;
    footer: ReactNode;
    onSubmit: (e: FormEvent<HTMLFormElement>) => Promise<void>;
  }) => (
    <form onSubmit={onSubmit}>
      <h2>{title}</h2>
      {children}
      <button type="submit">{submitLabel}</button>
      {footer}
    </form>
  ),
}));

describe("RegisterForm", () => {
  const changeFormMock = jest.fn();

  const setup = () => {
    const user = userEvent.setup();

    render(<RegisterForm setView={changeFormMock} />);

    return { user };
  };

  const fillForm = async (
    user: ReturnType<typeof userEvent.setup>,
    password = "password123",
    confirmPassword = "password123",
  ) => {
    await user.type(
      screen.getByPlaceholderText("register.fields.name"),
      "John",
    );
    await user.type(
      screen.getByPlaceholderText("register.fields.email"),
      "john@gmail.com",
    );
    await user.type(screen.getByTestId("password"), password);
    await user.type(screen.getByTestId("confirm-password"), confirmPassword);
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should render all form fields", () => {
    setup();

    expect(
      screen.getByPlaceholderText("register.fields.name"),
    ).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText("register.fields.email"),
    ).toBeInTheDocument();
    expect(screen.getByTestId("password")).toBeInTheDocument();
    expect(screen.getByTestId("confirm-password")).toBeInTheDocument();
  });

  it("should call registerUser with form data", async () => {
    const { user } = setup();

    jest
      .mocked(registerUser)
      .mockResolvedValue({} as Awaited<ReturnType<typeof registerUser>>);

    await fillForm(user);

    await user.click(screen.getByRole("button", { name: "register.submit" }));

    expect(registerUser).toHaveBeenCalledWith({
      name: "John",
      email: "john@gmail.com",
      password: "password123",
      confirmPassword: "password123",
    });
  });

  it("should show error if password is less than 6 characters", async () => {
    const { user } = setup();

    jest.mocked(registerUser).mockResolvedValue({
      error: "The password must be at least 6 characters long.",
    } as Awaited<ReturnType<typeof registerUser>>);

    await fillForm(user, "hello", "hello");

    await user.click(screen.getByRole("button", { name: "register.submit" }));

    expect(
      await screen.findByText("register.errors.password-too-short"),
    ).toBeInTheDocument();

    expect(changeFormMock).not.toHaveBeenCalled();
  });

  it("should show error if passwords don't match", async () => {
    const { user } = setup();

    jest.mocked(registerUser).mockResolvedValue({
      error: "The passwords don't match",
    } as Awaited<ReturnType<typeof registerUser>>);

    await fillForm(user, "password123", "different123");

    await user.click(screen.getByRole("button", { name: "register.submit" }));

    expect(
      await screen.findByText("register.errors.password-mismatch"),
    ).toBeInTheDocument();
  });

  it("should show error if email already exists", async () => {
    const { user } = setup();

    jest.mocked(registerUser).mockResolvedValue({
      error: "A user with this email already exists.",
    } as Awaited<ReturnType<typeof registerUser>>);

    await fillForm(user);

    await user.click(screen.getByRole("button", { name: "register.submit" }));

    expect(
      await screen.findByText("register.errors.email-exists"),
    ).toBeInTheDocument();
  });

  it("should show generic error", async () => {
    const { user } = setup();

    jest.mocked(registerUser).mockResolvedValue({
      error: "Registration error",
    } as Awaited<ReturnType<typeof registerUser>>);

    await fillForm(user);

    await user.click(screen.getByRole("button", { name: "register.submit" }));

    expect(
      await screen.findByText("register.errors.generic"),
    ).toBeInTheDocument();
  });

  it("should show original message for unknown error", async () => {
    const { user } = setup();

    jest.mocked(registerUser).mockResolvedValue({
      error: "Something went wrong",
    } as Awaited<ReturnType<typeof registerUser>>);

    await fillForm(user);

    await user.click(screen.getByRole("button", { name: "register.submit" }));

    expect(await screen.findByText("Something went wrong")).toBeInTheDocument();
  });

  it("should show success toast and switch to login after registration", async () => {
    const { user } = setup();

    jest
      .mocked(registerUser)
      .mockResolvedValue({} as Awaited<ReturnType<typeof registerUser>>);

    await fillForm(user);

    await user.click(screen.getByRole("button", { name: "register.submit" }));

    expect(toast.success).toHaveBeenCalledWith("register.toast.success");
    expect(changeFormMock).toHaveBeenCalledWith("login");
  });

  it("should switch to login when footer button is clicked", async () => {
    const { user } = setup();

    await user.click(
      screen.getByRole("button", { name: "register.footer.sign-in" }),
    );

    expect(changeFormMock).toHaveBeenCalledWith("login");
  });
});
