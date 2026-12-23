import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Transaction } from "@/lib/types/transaction.types";
import { EditTransactionModal } from "./edit-transaction-modal";

const updateTransaction = vi.fn();

vi.mock("@/lib/transactions/transactions-context", () => ({
  useTransactions: () => ({ updateTransaction }),
}));

vi.mock("@/components/ui/toast/hooks/use-toast-methods", () => ({
  useToastMethods: () => ({ success: vi.fn(), error: vi.fn() }),
}));

const transaction: Transaction = {
  id: "1",
  description: "Assinatura",
  date: "10/05/2026",
  amount: -19.99,
  type: "debit",
  category: "lazer",
};

describe("EditTransactionModal", () => {
  beforeEach(() => updateTransaction.mockClear());

  it.each([
    [-19.99, "R$ 19,99"],
    [-1234.56, "R$ 1.234,56"],
    [-4.35, "R$ 4,35"],
  ])("shows the amount %d as %s", (amount, expected) => {
    render(
      <EditTransactionModal transaction={{ ...transaction, amount }} onClose={vi.fn()} />
    );
    expect(screen.getByLabelText<HTMLInputElement>("Valor").value).toBe(expected);
  });

  it("saves the same transaction when nothing changes", async () => {
    render(<EditTransactionModal transaction={transaction} onClose={vi.fn()} />);
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    expect(updateTransaction).toHaveBeenCalledWith("1", transaction);
  });
});
