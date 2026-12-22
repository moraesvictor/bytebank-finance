import { describe, expect, it } from "vitest";
import { applyCurrencyMask, formatCurrency, parseCurrency } from "./currency-mask";

describe("formatCurrency", () => {
  it.each([
    ["", "R$ 0,00"],
    ["abc", "R$ 0,00"],
    ["5", "R$ 0,05"],
    [150, "R$ 1,50"],
    [123456789, "R$ 1.234.567,89"],
  ])("formats %s cents as %s", (value, expected) => {
    expect(formatCurrency(value)).toBe(expected);
  });
});

describe("parseCurrency", () => {
  it.each([
    ["R$ 1.234,56", 123456],
    ["R$ 0,00", 0],
    ["", 0],
    ["abc", 0],
  ])("reads %s as %d cents", (value, expected) => {
    expect(parseCurrency(value)).toBe(expected);
  });

  it("reverses formatCurrency", () => {
    expect(parseCurrency(formatCurrency(987654))).toBe(987654);
  });
});

describe("applyCurrencyMask", () => {
  it("shifts the digits to the left as the user types", () => {
    const typed = ["1", "2", "3", "4", "5", "6"].reduce(
      (field, digit) => applyCurrencyMask(field + digit),
      "R$ 0,00"
    );
    expect(typed).toBe("R$ 1.234,56");
  });

  it("shows zero when the field is empty", () => {
    expect(applyCurrencyMask("")).toBe("R$ 0,00");
  });

  it("ignores digits after the eleventh", () => {
    expect(applyCurrencyMask("123456789019")).toBe("R$ 123.456.789,01");
  });
});
