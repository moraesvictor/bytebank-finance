import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ModalProvider } from "@/components/ui/modal/hooks/use-modal-context";
import {
  DashboardWidgetsProvider,
  type DashboardWidget,
} from "@/lib/contexts/dashboard-widgets-context";
import { DashboardContainer } from "./dashboard-container";

vi.mock("@/lib/transactions/transactions-context", () => ({
  useTransactions: () => ({
    transactions: [],
    balanceHistory: [],
    bankBalance: {
      userName: "Ana",
      balance: 10000,
      balanceVariation: 0,
      income: 0,
      expenses: 0,
      progress: 0,
    },
  }),
}));

const WIDGET_TITLES: Record<DashboardWidget, string> = {
  "balance-card": "Bem-vindo, Ana",
  "bank-statement": "Extrato bancário",
  "financial-summary": "Resumo Financeiro do Mês",
  "balance-chart": "Evolução do patrimônio",
  "category-chart": "Gastos por Categoria",
};

const ALL_WIDGETS = Object.keys(WIDGET_TITLES) as DashboardWidget[];
const EMPTY_MESSAGE = /Nenhum widget selecionado/;

const renderDashboard = () =>
  render(
    <DashboardWidgetsProvider>
      <ModalProvider>
        <DashboardContainer />
      </ModalProvider>
    </DashboardWidgetsProvider>
  );

const saveWidgets = (widgets: DashboardWidget[]) =>
  localStorage.setItem("dashboard-widgets", JSON.stringify(widgets));

const visibleWidgets = () =>
  ALL_WIDGETS.filter((widget) => screen.queryByText(WIDGET_TITLES[widget]));

describe("DashboardContainer", () => {
  it("shows every widget by default", () => {
    renderDashboard();
    expect(visibleWidgets()).toEqual(ALL_WIDGETS);
  });

  it.each(ALL_WIDGETS)("shows only %s when it is the only one saved", (widget) => {
    saveWidgets([widget]);
    renderDashboard();
    expect(visibleWidgets()).toEqual([widget]);
  });

  it.each(ALL_WIDGETS)("keeps the other widgets when %s is hidden", (hidden) => {
    const others = ALL_WIDGETS.filter((widget) => widget !== hidden);
    saveWidgets(others);
    renderDashboard();
    expect(visibleWidgets()).toEqual(others);
  });

  it("hides one widget from the settings and restores the default", async () => {
    const user = userEvent.setup();
    renderDashboard();

    await user.click(screen.getByRole("button", { name: "Personalizar dashboard" }));
    await user.click(screen.getByRole("checkbox", { name: "Card de Saldo" }));
    expect(visibleWidgets()).toEqual(
      ALL_WIDGETS.filter((widget) => widget !== "balance-card")
    );

    await user.click(screen.getByRole("button", { name: "Restaurar Padrão" }));
    expect(visibleWidgets()).toEqual(ALL_WIDGETS);
  });

  it("keeps the dashboard empty after a reload when every widget is hidden", () => {
    saveWidgets([]);
    renderDashboard();
    expect(visibleWidgets()).toEqual([]);
    expect(screen.getByText(EMPTY_MESSAGE)).toBeTruthy();
  });

  it("links the balance card to the transfers page", () => {
    saveWidgets(["balance-card"]);
    renderDashboard();
    const link = screen.getByRole("link", { name: "Transferências" });
    expect(link.getAttribute("href")).toBe("/transferencias");
  });
});
