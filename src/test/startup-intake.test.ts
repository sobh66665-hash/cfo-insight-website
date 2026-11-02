import { describe, expect, it } from "vitest";
import { UNKNOWN, isAcceptedFile, stepsFor, validateStep } from "@/lib/startup-intake";

const money = stepsFor("prerevenue")[1]!;
describe("startup intake", () => {
  it("shows only stage-relevant questions", () => {
    const ids = (s: Parameters<typeof stepsFor>[0]) => stepsFor(s).flatMap(x => x.fields.map(f => f.id));
    expect(ids("idea")).toContain("idea");
    expect(ids("idea")).not.toContain("bookkeeping");
    expect(ids("operating")).toContain("bookkeeping");
  });
  it("accepts 'I don't know' for a required amount", () => {
    expect(validateStep(money, { invested: UNKNOWN, cash: UNKNOWN, fixedCosts: "0" })).toEqual({});
  });
  it("flags missing required and negative amounts", () => {
    expect(validateStep(money, { invested: "-5", cash: "" })).toMatchObject({ invested: "number", cash: "required", fixedCosts: "required" });
  });
  it("accepts only PDF, spreadsheet, CSV and image files", () => {
    expect(isAcceptedFile("plan.PDF")).toBe(true);
    expect(isAcceptedFile("pnl.xlsx")).toBe(true);
    expect(isAcceptedFile("script.exe")).toBe(false);
  });
});
