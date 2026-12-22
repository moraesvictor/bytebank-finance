import { describe, expect, it, vi } from "vitest";
import { dateUtils } from "./date";

describe("dateUtils", () => {
  it("formats a date as DD/MM/YYYY", () => {
    expect(dateUtils.formatBR(new Date(2026, 2, 5))).toBe("05/03/2026");
  });

  it("parses DD/MM/YYYY as local midnight", () => {
    expect(dateUtils.parseBR("05/03/2026")).toEqual(new Date(2026, 2, 5));
  });

  it("parses the last day of a leap year February", () => {
    expect(dateUtils.parseBR("29/02/2028")).toEqual(new Date(2028, 1, 29));
  });

  it("converts to the date input format with padding", () => {
    expect(dateUtils.toInputDate("5/3/2026")).toBe("2026-03-05");
  });

  it("converts from the date input format", () => {
    expect(dateUtils.fromInputDate("2026-03-05")).toBe("05/03/2026");
  });

  it("keeps the same day when converting there and back", () => {
    expect(dateUtils.fromInputDate(dateUtils.toInputDate("31/12/2026"))).toBe(
      "31/12/2026"
    );
  });

  it("returns the current month counted from zero", () => {
    vi.useFakeTimers({ now: new Date(2026, 0, 31, 23, 59) });
    expect(dateUtils.getCurrentMonth()).toEqual({ month: 0, year: 2026 });
  });
});
