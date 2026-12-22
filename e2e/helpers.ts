import { expect, type Page } from "@playwright/test";

export const PRIVATE_PAGES = [
  { path: "/dashboard", text: "Resumo Financeiro do Mês" },
  { path: "/transacoes", text: "Listagem de Transações" },
  { path: "/transferencias", text: "Transferência e PIX" },
  { path: "/investimentos", text: "Meus Investimentos" },
];

export const USER = {
  name: "Ana Teste",
  email: "ana@example.com",
  password: "senha-de-teste",
};

export const signUp = async (page: Page) => {
  await page.goto("/home");
  await page.getByRole("button", { name: "Abrir minha conta" }).click();
  await page.getByLabel("Nome").fill(USER.name);
  await page.getByLabel("Email").fill(USER.email);
  await page.getByLabel("Senha").fill(USER.password);
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Criar Conta" }).click();
  await expect(page.getByText("Conta criada com sucesso!")).toBeVisible();
};

export const logIn = async (page: Page, password = USER.password) => {
  await page.getByRole("button", { name: "Já tenho conta" }).click();
  await page.getByLabel("Email").fill(USER.email);
  await page.getByLabel("Senha").fill(password);
  await page.getByRole("button", { name: "Login" }).click();
};

export const startSession = async (page: Page) => {
  await signUp(page);
  await logIn(page);
  await expect(page).toHaveURL("/dashboard");
  await expect(page.getByText(`Bem-vindo, ${USER.name}`)).toBeVisible();
};

export const openFromMenu = (page: Page, name: string) =>
  page.getByRole("navigation").getByRole("link", { name }).click();

export const sendPix = async (page: Page, key: string, digits: string) => {
  await openFromMenu(page, "Transferências");
  await page.getByPlaceholder("Digite a chave PIX").fill(key);
  await page.getByPlaceholder("digite o valor").fill(digits);
  await page.getByRole("button", { name: "Transferir" }).click();
  await expect(page.getByText("Transação realizada com sucesso!")).toBeVisible();
};

export const searchTransactions = (page: Page, description: string) =>
  page.getByRole("textbox", { name: "Buscar transações" }).fill(description);

export const userArea = (page: Page) =>
  page.getByText(`Área de ${USER.name}`).filter({ visible: true });
