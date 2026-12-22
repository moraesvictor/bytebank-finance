"use client";
import { createContext, useContext, useMemo, type ReactNode } from "react";
import { APP_CONSTANTS } from "@/lib/config/constants";
import { createInvestments } from "@/lib/faker/investment.factory";
import { useAuth } from "@/lib/indexedDb/auth-context";
import type { Investment } from "@/lib/types/investment.types";

const InvestmentsContext = createContext<Investment[] | null>(null);

export const InvestmentsProvider = ({ children }: { children: ReactNode }) => {
  const { currentUser, ready } = useAuth();
  const userId = currentUser?.id ?? 0;

  const investments = useMemo(() => {
    if (!ready) return [];

    const { INVESTMENT_COUNT_MIN, INVESTMENT_COUNT_MAX } = APP_CONSTANTS;
    const range = INVESTMENT_COUNT_MAX - INVESTMENT_COUNT_MIN + 1;
    return createInvestments(INVESTMENT_COUNT_MIN + (userId % range));
  }, [ready, userId]);

  return (
    <InvestmentsContext.Provider value={investments}>
      {children}
    </InvestmentsContext.Provider>
  );
};

export const useInvestments = () => {
  const investments = useContext(InvestmentsContext);
  if (!investments) {
    throw new Error("useInvestments must be used within an InvestmentsProvider");
  }
  return investments;
};
