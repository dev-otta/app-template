import { expect, test } from "@playwright/test";

test("signs in and shows the home screen", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/sign-in/u);

  await page.getByLabel("Email").fill("admin@devotta.no");
  await page.getByLabel("Password").fill("Testpassord1!");
  await page.getByRole("button", { name: "Sign in" }).click();

  await expect(
    page.getByRole("heading", { name: "Welcome, Admin" })
  ).toBeVisible();
  await expect(
    page
      .getByRole("navigation", { name: "Main" })
      .getByRole("link", { name: "Home" })
  ).toHaveAttribute("aria-current", "page");
  await expect(page.getByText("admin@devotta.no")).toBeVisible();
});
