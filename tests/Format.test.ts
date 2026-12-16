import { describe, expect, it } from "vitest";
import { formatHours, formatMinutes, formatWeeks } from "@/lib/format";

describe("formatHours", () => {
  it("uses the right word for one and for many", () => {
    expect(formatHours(1)).toBe("1 hour");
    expect(formatHours(4)).toBe("4 hours");
    expect(formatHours(0)).toBe("0 hours");
  });

  it("keeps halves and trims rounding noise", () => {
    expect(formatHours(1.5)).toBe("1.5 hours");
    expect(formatHours(0.1 + 0.2)).toBe("0.3 hours");
  });
});

describe("formatMinutes", () => {
  it("shows minutes, whole hours, or both", () => {
    expect(formatMinutes(45)).toBe("45 min");
    expect(formatMinutes(60)).toBe("1 h");
    expect(formatMinutes(105)).toBe("1 h 45 min");
    expect(formatMinutes(300)).toBe("5 h");
  });

  it("rounds to whole minutes", () => {
    expect(formatMinutes(29.6)).toBe("30 min");
  });
});

describe("formatWeeks", () => {
  it("uses the right word for one and for many", () => {
    expect(formatWeeks(1)).toBe("1 week");
    expect(formatWeeks(24)).toBe("24 weeks");
  });
});