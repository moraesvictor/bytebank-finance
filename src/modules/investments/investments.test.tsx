import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createInvestmentHistory, createInvestments } from "@/lib/faker/investment.factory";
import type { Investment } from "@/lib/types/investment.types";
import { useInvestmentsBalance } from "./components/investments-balance-card/hooks/use-investments-balance";
import { useInvestmentsChart } from "./components/investments-chart/hooks/use-investments-chart";
import { useInvestmentsDistribution } from "./components/investments-distribution-chart/hooks/use-investments-distribution";
import { InvestmentsProvider } from "./investments-context";

vi.mock("@/lib/indexedDb/auth-context", () => ({
  useAuth: () => ({ currentUser: { id: 1 }, ready: true }),
}));

vi.mock("@/lib/faker/investment.factory", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/faker/investment.factory")>()),
  createInvestments: vi.fn(),
}));

const investment = (
  date: string,
  amount: number,
  returnRate: number,
  type: Investment["type"] = "STOCKS"
): Investment => ({ id: `${date}-${amount}`, name: "Fundo", type, amount, date, returnRate });

const investments = [
  investment("15/05/2026", 2500.75, 4.2),
  investment("01/05/2026", 1000, 12),
  investment("20/02/2026", 30000.33, 7.77, "ETF"),
  investment("10/08/2025", 12345.67, 14.9, "SAVINGS"),
];

const renderInvestments = () =>
  renderHook(
    () => ({
      balance: useInvestmentsBalance(),
      chart: useInvestmentsChart(),
      distribution: useInvestmentsDistribution(),
    }),
    { wrapper: InvestmentsProvider }
  ).result.current;

beforeEach(() => {
  vi.useFakeTimers({ now: new Date(2026, 4, 15, 12) });
  vi.mocked(createInvestments).mockReturnValue(investments);
});

describe("investments page data", () => {
  it.each([
    ["in the middle of the month", new Date(2026, 4, 15, 12)],
    ["on the last day of the month", new Date(2026, 4, 31, 23, 30)],
    ["on the first day of the month", new Date(2026, 5, 1, 9)],
  ])("ends the chart at the total of the summary card %s", (_, now) => {
    vi.setSystemTime(now);
    const { balance, chart } = renderInvestments();
    expect(chart).toHaveLength(6);
    expect(chart.at(-1)?.value).toBe(balance.currentValue);
  });

  it("splits the same total by type", () => {
    const { balance, distribution } = renderInvestments();
    const total = distribution.reduce((sum, slice) => sum + slice.value, 0);
    expect(distribution.map((slice) => slice.name)).toEqual([
      "ETF",
      "Poupança",
      "Ações",
    ]);
    expect(total).toBeCloseTo(balance.currentValue, 1);
  });

  it("adds the return to the invested amount", () => {
    const { balance } = renderInvestments();
    expect(balance.totalInvested).toBe(45846.75);
    expect(balance.totalInvestments).toBe(4);
    expect(balance.totalInvested + balance.totalReturn).toBeCloseTo(
      balance.currentValue,
      2
    );
  });
});

describe("createInvestmentHistory", () => {
  it("counts an investment only from the month it was made", () => {
    const values = createInvestmentHistory([investment("10/03/2026", 1000, 0)]).map(
      (point) => point.value
    );
    expect(values).toEqual([0, 0, 0, 1000, 1000, 1000]);
  });
});
