"use client";
import { useMemo } from "react";
import { useInvestments } from "@/modules/investments/investments-context";
import { InvestmentType } from "@/lib/types/investment.types";
import { getInvestmentTypeName } from "@/lib/utils/investment-type-mapper";

export type InvestmentDistribution = {
  name: string;
  value: number;
};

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
      .map(([type, value]) => ({
        name: getInvestmentTypeName(type as InvestmentType),
        value: Number(value.toFixed(2)),
      }))
      .sort((a, b) => b.value - a.value);
  }, [investments]);

  return distribution;
};

