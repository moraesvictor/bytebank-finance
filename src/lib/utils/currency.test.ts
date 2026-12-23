import { describe, expect, it } from "vitest";
import { formatCurrencyBR } from "./currency";

const normalizeSpaces = (value: string) => value.replace(/\s/g, " ");

describe("formatCurrencyBR", () => {
  it.each([
    [0, "R$ 0,00"],
    [19.9, "R$ 19,90"],
    [1234567.89, "R$ 1.234.567,89"],
    [-50.5, "-R$ 50,50"],
  ])("formats %d as %s", (value, expected) => {
    expect(normalizeSpaces(formatCurrencyBR(value))).toBe(expected);
  });
});
