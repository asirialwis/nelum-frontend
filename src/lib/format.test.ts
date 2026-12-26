import { expect, it } from "vitest";
import { formatAccount, formatDateTime, formatMoney } from "./format";

it("formats money with two decimals and separators", () => {
  expect(formatMoney(1234567.5)).toBe("LKR 1,234,567.50");
});

it("groups account numbers", () => {
  expect(formatAccount("100010001001")).toBe("1000 1000 1001");
});

it("shows Sri Lankan time whatever the server's time zone", () => {
  expect(formatDateTime("2026-12-25T20:00:00Z")).toBe("26 Dec 2026, 01:30");
});
