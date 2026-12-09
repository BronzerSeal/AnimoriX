import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LoginForm } from "./login-form";
import { signInWithCredentials } from "../model/actions/sign-in-with-credentials";
import { toast } from "sonner";
import type { ReactNode, FormEvent } from "react";

jest.mock("next-intl", () => ({
  useTranslations: () => (key: string, values?: { error: string }) =>
    values ? `${key}: ${values.error}` : key,
}));

jest.mock("../model/actions/sign-in-with-credentials", () => ({
  signInWithCredentials: jest.fn(),
}));

jest.mock("sonner", () => ({
  toast: {
    success: jest.fn(),
    error: jest.fn(),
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

describe("LoginForm", () => {
  const onSwitchMock = jest.fn();
  const closeModalMock = jest.fn();

  const setup = () => {
    const user = userEvent.setup();

    render(<LoginForm onSwitch={onSwitchMock} closeModal={closeModalMock} />);

    return { user };
  };

  const fillForm = async (user: ReturnType<typeof userEvent.setup>) => {
    await user.type(
      screen.getByPlaceholderText("login.fields.email-or-username"),
      "john@gmail.com",
    );

    await user.type(
      screen.getByPlaceholderText("login.fields.password"),
      "password123",
    );
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should render all form fields", () => {
    setup();

    expect(
      screen.getByPlaceholderText("login.fields.email-or-username"),
    ).toBeInTheDocument();

    expect(
      screen.getByPlaceholderText("login.fields.password"),
    ).toBeInTheDocument();
  });

  it("should call signInWithCredentials with form data", async () => {
    const { user } = setup();

    jest.mocked(signInWithCredentials).mockResolvedValue({
      error: null,
      status: 200,
      ok: true,
      url: "http://localhost:3000",
    });

    await fillForm(user);

    await user.click(screen.getByRole("button", { name: "login.submit" }));

    expect(signInWithCredentials).toHaveBeenCalledWith(
      "john@gmail.com",
      "password123",
    );
  });

  it("should show error toast for invalid credentials", async () => {
    const { user } = setup();

    jest.mocked(signInWithCredentials).mockResolvedValue({
      error: "CredentialsSignin",
    });

    await fillForm(user);

    await user.click(screen.getByRole("button", { name: "login.submit" }));

    expect(toast.error).toHaveBeenCalledWith("login.toast.invalid-credentials");

    expect(closeModalMock).not.toHaveBeenCalled();
  });

  it("should show error toast for Google account", async () => {
    const { user } = setup();

    jest.mocked(signInWithCredentials).mockResolvedValue({
      error: "GOOGLE_ACCOUNT",
    });

    await fillForm(user);

    await user.click(screen.getByRole("button", { name: "login.submit" }));

    expect(toast.error).toHaveBeenCalledWith("login.toast.google-account");
  });

  it("should show authorization error for unknown errors", async () => {
    const { user } = setup();

    jest.mocked(signInWithCredentials).mockResolvedValue({
      error: "Some error",
    });

    await fillForm(user);

    await user.click(screen.getByRole("button", { name: "login.submit" }));

    expect(toast.error).toHaveBeenCalledWith(
      "login.toast.authorization-error: Some error",
    );
  });

  it("should show success toast and close modal after login", async () => {
    const { user } = setup();

    jest.mocked(signInWithCredentials).mockResolvedValue({
      error: null,
      status: 200,
      ok: true,
      url: "http://localhost:3000",
    });

    await fillForm(user);

    await user.click(screen.getByRole("button", { name: "login.submit" }));

    expect(toast.success).toHaveBeenCalledWith("login.toast.success");
    expect(closeModalMock).toHaveBeenCalledTimes(1);
  });

  it("should call onSwitch when sign-up button is clicked", async () => {
    const { user } = setup();

    await user.click(
      screen.getByRole("button", { name: "login.footer.sign-up" }),
    );

    expect(onSwitchMock).toHaveBeenCalledTimes(1);
  });
});
