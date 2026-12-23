import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { openFromMenu, PRIVATE_PAGES, searchTransactions, sendPix, startSession } from "./helpers";

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22a", "wcag22aa"];

const expectNoViolations = async (page: Page) => {
  const { violations } = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
  const summary = violations.flatMap(({ id, impact, nodes }) =>
    nodes.map((node) => `${id} (${impact}): ${node.target.join(" ")} ${node.html} ${node.any[0]?.message ?? ""}`)
  );
  expect(summary).toEqual([]);
};

test("home and its dialogs", async ({ page }) => {
  await page.goto("/home");
  await expectNoViolations(page);

  for (const name of ["Abrir minha conta", "Já tenho conta", "Sobre", "Serviços"]) {
    await page.goto("/home");
    await page.getByRole("button", { name }).click();
    await expectNoViolations(page);
  }
});

const LOADED: Record<string, (page: Page) => Locator> = {
  "/dashboard": (page) => page.getByText(/^[+-] R\$/),
  "/transacoes": (page) => page.getByText("Todas as transações foram carregadas"),
  "/transferencias": (page) => page.getByText(/^[+-] R\$/),
  "/investimentos": (page) => page.getByRole("list", { name: "Distribuição por tipo" }),
};

for (const { path } of PRIVATE_PAGES) {
  test(path, async ({ page }) => {
    await startSession(page);
    await page.goto(path);
    await expect(LOADED[path](page).first()).toBeVisible();
    await expectNoViolations(page);
  });
}

test("dashboard settings dialog", async ({ page }) => {
  await startSession(page);
  await page.getByRole("button", { name: "Personalizar dashboard" }).click();
  await expectNoViolations(page);
});

test("transaction dialogs", async ({ page }) => {
  await startSession(page);
  await sendPix(page, "chave-axe", "1000");
  await openFromMenu(page, "Transações");
  await searchTransactions(page, "chave-axe");

  await page.getByRole("button", { name: "Editar transação" }).click();
  await expectNoViolations(page);
  await page.getByRole("button", { name: "Cancelar" }).click();

  await page.getByRole("button", { name: "Deletar transação" }).click();
  await expectNoViolations(page);
});
