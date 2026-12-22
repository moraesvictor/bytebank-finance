import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Transaction } from "@/lib/types/transaction.types";
import { TransactionFinancialService } from "./transaction-financial.service";

let nextId = 0;

const transaction = (date: string, amount: number): Transaction => ({
  id: String(nextId++),
  description: "Lançamento",
  date,
  amount,
  type: amount >= 0 ? "credit" : "debit",
});

const balanceOf = (transactions: Transaction[], isReady = true) =>
  TransactionFinancialService.calculateBankBalance({
    transactions,
    userName: "Ana",
    isReady,
  });

beforeEach(() => {
  vi.useFakeTimers({ now: new Date(2026, 4, 15, 12) });
});

describe("calculateBankBalance", () => {
  const empty = {
    userName: "Ana",
    balance: 10000,
    balanceVariation: 0,
    income: 0,
    expenses: 0,
    progress: 0,
  };

  it("returns the initial balance without transactions", () => {
    expect(balanceOf([])).toEqual(empty);
  });

  it("returns the initial balance while data is not ready", () => {
    expect(balanceOf([transaction("10/05/2026", 500)], false)).toEqual(empty);
  });

  it("sums every month in the balance and only the current one in income and expenses", () => {
    expect(
      balanceOf([
        transaction("10/05/2026", 1000),
        transaction("11/05/2026", -300),
        transaction("20/04/2026", 500),
        transaction("20/04/2026", -100),
        transaction("10/05/2025", 50),
      ])
    ).toEqual({
      userName: "Ana",
      balance: 11150,
      balanceVariation: 75,
      income: 1000,
      expenses: 300,
      progress: 38,
    });
  });

  it("compares January with December of the previous year", () => {
    vi.setSystemTime(new Date(2026, 0, 10, 12));
    expect(
      balanceOf([
        transaction("05/01/2026", 300),
        transaction("20/12/2025", 200),
        transaction("20/12/2026", 9999),
      ]).balanceVariation
    ).toBe(50);
  });

  it("measures the variation against the size of a negative month", () => {
    expect(
      balanceOf([transaction("10/05/2026", 100), transaction("10/04/2026", -200)])
        .balanceVariation
    ).toBe(150);
  });

  it("reports 100% when the previous month has no movement", () => {
    expect(balanceOf([transaction("10/05/2026", 100)]).balanceVariation).toBe(100);
  });

  it("limits the goal progress to 100%", () => {
    expect(
      balanceOf([transaction("10/05/2026", 100), transaction("10/05/2026", -900)])
        .progress
    ).toBe(100);
  });

  it("keeps the progress at zero without income", () => {
    expect(balanceOf([transaction("10/05/2026", -900)]).progress).toBe(0);
  });

  it("rounds floating point sums to cents", () => {
    const result = balanceOf([
      transaction("10/05/2026", 0.1),
      transaction("10/05/2026", 0.2),
    ]);
    expect(result.income).toBe(0.3);
    expect(result.balance).toBe(10000.3);
  });
});

describe("calculateBalanceHistory", () => {
  const history = (transactions: Transaction[], isReady = true) =>
    TransactionFinancialService.calculateBalanceHistory(transactions, isReady);

  it("is empty without data", () => {
    expect(history([])).toEqual([]);
    expect(history([transaction("10/05/2026", 1)], false)).toEqual([]);
  });

  it("accumulates the balance over the last six months in any input order", () => {
    const points = history([
      transaction("15/05/2026", -50),
      transaction("30/04/2026", 100),
      transaction("01/03/2026", 200),
      transaction("01/01/2025", 1000),
    ]);

    expect(points.map((point) => point.month.replace(".", ""))).toEqual([
      "Dez",
      "Jan",
      "Fev",
      "Mar",
      "Abr",
      "Mai",
    ]);
    expect(points.map((point) => point.balance)).toEqual([
      11000, 11000, 11000, 11200, 11300, 11250,
    ]);
  });

  it("ends at the balance shown in the balance card", () => {
    const transactions = [
      transaction("15/05/2026", -50.55),
      transaction("30/04/2026", 100.1),
      transaction("01/03/2026", 200.2),
    ];
    expect(history(transactions).at(-1)?.balance).toBe(
      balanceOf(transactions).balance
    );
  });

  it("does not change the list it receives", () => {
    const transactions = [transaction("15/05/2026", 1), transaction("01/01/2026", 2)];
    const copy = [...transactions];
    history(transactions);
    expect(transactions).toEqual(copy);
  });
});
