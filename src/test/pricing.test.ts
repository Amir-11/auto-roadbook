import { describe, expect, it } from "vitest";
import { discountRate, lldMonthly, quote, rentalDays } from "@/lib/pricing";

describe("long-rental discounts", () => {
  it("gives no discount under 7 days", () => {
    expect(discountRate(6)).toBe(0);
    expect(quote(79, 3).total).toBe(237);
  });
  it("gives 10% from 7 days", () => {
    expect(discountRate(7)).toBe(0.1);
    expect(discountRate(13)).toBe(0.1);
    expect(quote(100, 7).total).toBe(630);
  });
  it("gives 15% from 14 days", () => {
    expect(discountRate(14)).toBe(0.15);
    expect(discountRate(29)).toBe(0.15);
    expect(quote(100, 14).total).toBe(1190);
  });
  it("gives 25% from 30 days", () => {
    expect(discountRate(30)).toBe(0.25);
    expect(quote(100, 30).total).toBe(2250);
    expect(lldMonthly(100)).toBe(2250);
  });
});

describe("quote", () => {
  it("adds add-ons per day without discounting them", () => {
    const q = quote(100, 7, ["second_driver", "delivery"]);
    expect(q.rental).toBe(630);
    expect(q.addons).toBe(70);
    expect(q.total).toBe(700);
  });
  it("counts every started 24h as a day", () => {
    const a = new Date("2026-12-15T10:00:00");
    expect(rentalDays(a, new Date("2026-12-18T10:00:00"))).toBe(3);
    expect(rentalDays(a, new Date("2026-12-18T12:00:00"))).toBe(4);
    expect(rentalDays(a, a)).toBe(1);
  });
});
