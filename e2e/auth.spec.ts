import { expect, test } from "@playwright/test";
import { logIn, PRIVATE_PAGES, signUp, startSession, USER, userArea } from "./helpers";

test("signs up, logs in and logs out", async ({ page }) => {
  await startSession(page);
  await expect(userArea(page)).toBeVisible();

  await page.getByRole("banner").getByRole("button", { name: "Sair" }).click();
  await page.getByRole("button", { name: "Sair" }).last().click();
  await expect(page).toHaveURL(/\/home/);

  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/home\?/);
});

test("refuses a wrong password", async ({ page }) => {
  await signUp(page);
  await logIn(page, "outra-senha");
  await expect(page.getByText("Email ou senha inválidos")).toBeVisible();
  await expect(page).toHaveURL("/home");
});

test("refuses a second account with the same email", async ({ page }) => {
  await signUp(page);
  await page.getByRole("button", { name: "Abrir minha conta" }).click();
  await page.getByLabel("Nome").fill("Outra pessoa");
  await page.getByLabel("Email").fill(USER.email);
  await page.getByLabel("Senha").fill(USER.password);
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Criar Conta" }).click();
  await expect(page.getByText("Email já cadastrado")).toBeVisible();
});

test("stays logged in after reloading each private page", async ({ page }) => {
  await startSession(page);

  for (const { path, text } of PRIVATE_PAGES) {
    await page.goto(path);
    await expect(page.getByText(text)).toBeVisible();
    await page.reload();
    await expect(page.getByText(text)).toBeVisible();
    await expect(userArea(page)).toBeVisible();
    await expect(page).toHaveURL(path);
  }
});

for (const { path } of PRIVATE_PAGES) {
  test(`sends ${path} to home without a session`, async ({ page }) => {
    await page.goto(path);
    await expect(page).toHaveURL((url) => {
      return (
        url.pathname === "/home" && url.searchParams.get("redirect") === path
      );
    });
    await expect(page.getByRole("button", { name: "Já tenho conta" })).toBeVisible();
  });
}

test("sends to home when only the cookies are left", async ({ page }) => {
  await startSession(page);
  await page.evaluate(() => localStorage.removeItem("auth-current-user"));
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/home\?/);
});
