"use client";
import { useMemo } from "react";
import { PieChartCard } from "@/components/ui/pie-chart-card/pie-chart-card";
import { useTransactions } from "@/lib/transactions/transactions-context";
import { CATEGORY_LABELS } from "@/lib/constants/categories";
import { dateUtils } from "@/lib/utils/date";

export const DashboardCategoryChart = () => {
  const { transactions } = useTransactions();
  const { month: currentMonth, year: currentYear } = dateUtils.getCurrentMonth();

  const categoryData = useMemo(() => {
    const monthlyTransactions = transactions.filter((tx) => {
      const txDate = dateUtils.parseBR(tx.date);
      return (
        txDate.getMonth() === currentMonth &&
        txDate.getFullYear() === currentYear &&
        tx.type === "debit" &&
        tx.category
      );
    });

    const categoryMap = new Map<string, number>();

    monthlyTransactions.forEach((tx) => {
      if (tx.category) {
        const current = categoryMap.get(tx.category) || 0;
        categoryMap.set(tx.category, current + Math.abs(tx.amount));
      }
    });

    return Array.from(categoryMap.entries())
      .map(([category, value]) => ({
        name: CATEGORY_LABELS[category as keyof typeof CATEGORY_LABELS],
        value: Number(value.toFixed(2)),
      }))
      .sort((a, b) => b.value - a.value);
  }, [transactions, currentMonth, currentYear]);

  return (
    <PieChartCard
      title="Gastos por Categoria"
      data={categoryData}
      emptyMessage="Nenhum gasto categorizado este mês"
    />
  );
};
