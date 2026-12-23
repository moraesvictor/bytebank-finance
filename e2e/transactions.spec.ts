import { expect, test, type Page } from "@playwright/test";
import { openFromMenu, searchTransactions, sendPix, startSession } from "./helpers";

const PIX_KEY = "chave-e2e-001";
const DESCRIPTION = `PIX para ${PIX_KEY}`;

const openPixInTransactions = async (page: Page) => {
  await sendPix(page, PIX_KEY, "1999");
  await openFromMenu(page, "Transações");
  await searchTransactions(page, PIX_KEY);
  await expect(page.getByText("1 de 1 transação(ões)")).toBeVisible();
};

test.beforeEach(async ({ page }) => {
  await startSession(page);
});

test("lists a new PIX transfer as an expense", async ({ page }) => {
  await openPixInTransactions(page);
  await expect(page.getByText(DESCRIPTION).filter({ visible: true })).toBeVisible();
  await expect(page.getByText("- R$ 19.99").filter({ visible: true })).toBeVisible();
});

test("opens the transfers page from the balance card", async ({ page }) => {
  await page.getByRole("main").last().getByRole("link", { name: "Transferências" }).click();
  await expect(page).toHaveURL("/transferencias");
  await expect(page.getByText("Transferência e PIX")).toBeVisible();
});

test("keeps the dashboard inside a narrow phone screen", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await expect(page.getByText("Saídas:")).toBeVisible();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

test("lists a new bank transfer", async ({ page }) => {
  await openFromMenu(page, "Transferências");
  await page.getByRole("combobox").selectOption("transfer");
  await page.getByPlaceholder("Digite o nome do beneficiário").fill("Beneficiário E2E");
  await page.getByPlaceholder("digite a conta").fill("12345-6");
  await page.getByPlaceholder("digite o banco").fill("Banco E2E");
  await page.getByPlaceholder("digite a agência").fill("0001");
  await page.getByPlaceholder("digite o valor").fill("250000");
  await page.getByRole("button", { name: "Transferir" }).click();
  await expect(page.getByText("Transação realizada com sucesso!")).toBeVisible();

  await openFromMenu(page, "Transações");
  await searchTransactions(page, "Beneficiário E2E");
  await expect(
    page
      .getByText("Transferência para Beneficiário E2E - Banco E2E")
      .filter({ visible: true })
  ).toBeVisible();
  await expect(page.getByText("- R$ 2500.00").filter({ visible: true })).toBeVisible();
});

test("refuses an incomplete PIX transfer", async ({ page }) => {
  await openFromMenu(page, "Transferências");
  await page.getByPlaceholder("Digite a chave PIX").fill(PIX_KEY);
  await page.getByRole("button", { name: "Transferir" }).click();
  await expect(page.getByText("Preencha todos os campos do PIX")).toBeVisible();
});

test("edits a transaction", async ({ page }) => {
  await openPixInTransactions(page);
  await page.getByRole("button", { name: "Editar transação" }).click();

  await expect(page.getByLabel("Valor")).toHaveValue("R$ 19,99");
  await page.getByLabel("Descrição").fill(`${PIX_KEY} editada`);
  await page.getByLabel("Valor").fill("4550");
  await page.getByRole("button", { name: "Salvar" }).click();

  await expect(page.getByText("Transação atualizada com sucesso!")).toBeVisible();
  await expect(
    page.getByText(`${PIX_KEY} editada`).filter({ visible: true })
  ).toBeVisible();
  await expect(page.getByText("- R$ 45.50").filter({ visible: true })).toBeVisible();
  await expect(page.getByText(DESCRIPTION)).toHaveCount(0);
});

test("deletes a transaction only after confirmation", async ({ page }) => {
  await openPixInTransactions(page);

  await page.getByRole("button", { name: "Deletar transação" }).click();
  await page.getByRole("button", { name: "Cancelar" }).click();
  await expect(page.getByText("1 de 1 transação(ões)")).toBeVisible();

  await page.getByRole("button", { name: "Deletar transação" }).click();
  await page.getByRole("button", { name: "Deletar", exact: true }).click();
  await expect(page.getByText("Transação deletada com sucesso!")).toBeVisible();
  await expect(page.getByText("Nenhuma transação encontrada")).toBeVisible();
});
