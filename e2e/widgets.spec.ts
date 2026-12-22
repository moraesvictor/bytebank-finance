import { expect, test } from "@playwright/test";
import { startSession } from "./helpers";

const WIDGETS = [
  { option: "Card de Saldo", title: /^Bem-vindo,/ },
  { option: "Extrato Bancário", title: "Extrato bancário" },
  { option: "Resumo Financeiro", title: "Resumo Financeiro do Mês" },
  { option: "Gráfico de Evolução", title: "Evolução do patrimônio" },
  { option: "Gráfico de Categorias", title: "Gastos por Categoria" },
];

test("hides and shows widgets one by one and remembers the choice", async ({
  page,
}) => {
  await startSession(page);
  const widget = (title: string | RegExp) =>
    page.getByRole("main").last().getByText(title, { exact: true });

  await page.getByRole("button", { name: "Personalizar dashboard" }).click();

  for (const hidden of WIDGETS) {
    const option = page.getByRole("checkbox", { name: hidden.option });
    await option.uncheck();
    for (const { title } of WIDGETS) {
      await expect(widget(title)).toHaveCount(title === hidden.title ? 0 : 1);
    }
    await option.check();
    await expect(widget(hidden.title)).toHaveCount(1);
  }

  await page.getByRole("checkbox", { name: "Extrato Bancário" }).uncheck();
  await page.getByRole("button", { name: "Fechar", exact: true }).click();
  await page.reload();
  await expect(widget(/^Bem-vindo,/)).toBeVisible();
  await expect(widget("Extrato bancário")).toHaveCount(0);
});

test("keeps an empty dashboard after a reload", async ({ page }) => {
  await startSession(page);
  await page.getByRole("button", { name: "Personalizar dashboard" }).click();
  for (const { option } of WIDGETS) {
    await page.getByRole("checkbox", { name: option }).uncheck();
  }
  await page.getByRole("button", { name: "Fechar", exact: true }).click();
  await page.reload();
  await expect(page.getByText(/Nenhum widget selecionado/)).toBeVisible();
});
