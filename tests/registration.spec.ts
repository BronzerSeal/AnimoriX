import { test, expect, type Page } from "@playwright/test";

type RegistrationData = {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
};

test.describe("auth e2e tests", () => {
  const AccountName = "test";
  const randomEmail = `test${Math.floor(Math.random() * 100000)}@gmail.com`;

  const fillInputs = async (page: Page, data: RegistrationData) => {
    await page.getByPlaceholder("Name").fill(data.name);
    await page.getByPlaceholder("Email").fill(data.email);
    await page
      .getByPlaceholder("Password", { exact: true })
      .fill(data.password);
    await page.getByPlaceholder("Confirm password").fill(data.confirmPassword);
  };

  test.beforeEach(async ({ page }) => {
    await page.goto("http://localhost:3000/home");
    await page
      .getByTestId("auth-modal-trigger")
      .filter({ visible: true })
      .click();
  });

  test("should successfully change auth tabs", async ({ page }) => {
    await page.getByText("Sign up").click();

    await expect(page.getByText("Create your account")).toBeVisible();
  });

  test("should successfully register account", async ({ page }) => {
    await page.getByText("Sign up").click();

    await fillInputs(page, {
      name: AccountName,
      email: randomEmail,
      password: "123456",
      confirmPassword: "123456",
    });

    await page.getByRole("button", { name: /sign up/i }).click();

    await expect(
      page.getByText("User is registered successfully!"),
    ).toBeVisible();
  });

  test("should show error if passwords do not match", async ({ page }) => {
    await page.getByText("Sign up").click();

    await fillInputs(page, {
      name: AccountName,
      email: randomEmail,
      password: "123456",
      confirmPassword: "1",
    });

    await page.getByRole("button", { name: /sign up/i }).click();

    await expect(page.getByText("The passwords don't match")).toBeVisible();
  });
});
