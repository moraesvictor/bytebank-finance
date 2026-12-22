"use client";
import { useMemo } from "react";
import { useInvestments } from "@/modules/investments/investments-context";
import { InvestmentType } from "@/lib/types/investment.types";
import { getInvestmentTypeName } from "@/lib/utils/investment-type-mapper";

export type InvestmentDistribution = {
  name: string;
  value: number;
  fill: string;
};

const colors = [
  "#0d9488",
  "#10b981",
  "#3b82f6",
  "#8b5cf6",
  "#ec4899",
  "#f59e0b",
  "#ef4444",
  "#6366f1",
  "#14b8a6",
  "#22c55e",
];

export const useInvestmentsDistribution = (): InvestmentDistribution[] => {
  const investments = useInvestments();

  const distribution = useMemo(() => {
    if (investments.length === 0) {
      return [];
    }

    const now = new Date();
    const typeMap: Record<InvestmentType, number> = {} as Record<
      InvestmentType,
      number
    >;

    for (const investment of investments) {
      const investmentDate = new Date(
        investment.date.split("/").reverse().join("-")
      );
      const monthsHeld =
        (now.getTime() - investmentDate.getTime()) / (1000 * 60 * 60 * 24 * 30);
      const returnAmount =
        investment.amount *
        (investment.returnRate / 100) *
        (monthsHeld / 12);
      const currentValue = investment.amount + returnAmount;

      if (typeMap[investment.type]) {
        typeMap[investment.type] += currentValue;
      } else {
        typeMap[investment.type] = currentValue;
      }
    }

    return Object.entries(typeMap)
      .map(([type, value], index) => ({
        name: getInvestmentTypeName(type as InvestmentType),
        value: Number(value.toFixed(2)),
        fill: colors[index % colors.length],
      }))
      .sort((a, b) => b.value - a.value);
  }, [investments]);

  return distribution;
};

