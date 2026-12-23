import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TRANSACTION_CATEGORIES } from "@/lib/constants/categories";
import { investmentTypeMap } from "@/lib/utils/investment-type-mapper";
import { PIE_COLORS, PieChartCard } from "./pie-chart-card";

const CARD_BACKGROUND = "#f3f4f6";

const luminance = (hex: string) => {
  const [red, green, blue] = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};

const contrast = (first: string, second: string) => {
  const [light, dark] = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
};

describe("PieChartCard", () => {
  it.each(PIE_COLORS)("keeps %s at 3:1 or more on the card", (color) => {
    expect(contrast(color, CARD_BACKGROUND)).toBeGreaterThanOrEqual(3);
  });

  it("has a different color for every category and investment type", () => {
    expect(new Set(PIE_COLORS).size).toBe(PIE_COLORS.length);
    expect(PIE_COLORS.length).toBeGreaterThanOrEqual(TRANSACTION_CATEGORIES.debit.length);
    expect(PIE_COLORS.length).toBeGreaterThanOrEqual(Object.keys(investmentTypeMap).length);
  });

  it("identifies each slice by number, name and share", () => {
    render(
      <PieChartCard
        title="Gastos"
        emptyMessage="Sem dados"
        data={[
          { name: "Moradia", value: 750 },
          { name: "Lazer", value: 250 },
        ]}
      />
    );
    expect(screen.getAllByRole("listitem").map((item) => item.textContent)).toEqual([
      "1Moradia 75%",
      "2Lazer 25%",
    ]);
  });

  it("shows a message without data", () => {
    render(<PieChartCard title="Gastos" emptyMessage="Sem dados" data={[]} />);
    expect(screen.getByText("Sem dados")).toBeTruthy();
    expect(screen.queryByRole("list")).toBeNull();
  });
});
