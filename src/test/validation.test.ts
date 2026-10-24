import { describe, expect, it } from "vitest";
import { clientBriefSchema, contactSchema } from "@/lib/validation";

const validBrief = {
  companyName: "Example Co",
  industry: "Retail",
  annualRevenueRange: "1-5m",
  primaryFinancialGoals: "Improve monthly cash visibility",
  currentFinancialChallenges: "",
  taxJurisdiction: "UAE",
  consent: true,
};

describe("client brief", () => {
  it("accepts a complete brief", () => {
    expect(clientBriefSchema.safeParse(validBrief).success).toBe(true);
  });
  it("requires company name", () => {
    expect(clientBriefSchema.safeParse({ ...validBrief, companyName: "" }).success).toBe(false);
  });
  it("requires tax jurisdiction", () => {
    expect(clientBriefSchema.safeParse({ ...validBrief, taxJurisdiction: "" }).success).toBe(false);
  });
  it("requires privacy acknowledgement", () => {
    expect(clientBriefSchema.safeParse({ ...validBrief, consent: false }).success).toBe(false);
  });
  it("challenges are optional", () => {
    const { currentFinancialChallenges: _c, ...rest } = validBrief;
    expect(clientBriefSchema.safeParse(rest).success).toBe(true);
  });
});

describe("contact", () => {
  it("rejects invalid email", () => {
    expect(contactSchema.safeParse({ name: "Sam", email: "bad", message: "Hello there friend" }).success).toBe(false);
  });
});
