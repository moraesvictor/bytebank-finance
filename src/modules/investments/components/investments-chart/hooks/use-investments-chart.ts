"use client";
import { useMemo } from "react";
import { useInvestments } from "@/modules/investments/investments-context";
import { createInvestmentHistory } from "@/lib/faker/investment.factory";

export const useInvestmentsChart = () => {
  const investments = useInvestments();

  const investmentHistory = useMemo(() => {
    if (investments.length === 0) {
      return [];
    }

    return createInvestmentHistory(investments);
  }, [investments]);

  return investmentHistory;
};

