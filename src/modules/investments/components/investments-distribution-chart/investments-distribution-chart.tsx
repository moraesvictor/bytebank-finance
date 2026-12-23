"use client";
import { PieChartCard } from "@/components/ui/pie-chart-card/pie-chart-card";
import { useInvestmentsDistribution } from "./hooks/use-investments-distribution";

export const InvestmentsDistributionChart = () => {
  const distribution = useInvestmentsDistribution();

  return (
    <PieChartCard
      title="Distribuição por tipo"
      data={distribution}
      emptyMessage="Sem dados"
    />
  );
};
