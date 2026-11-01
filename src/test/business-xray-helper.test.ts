import { describe, expect, it } from "vitest";
import { approvedAnswer, answerSelection, helperInput } from "@/lib/business-xray-helper";
import { businessXray } from "@/lib/business-xray";

describe("Business X-Ray approved answer boundary", () => {
  it("returns only the approved timing content in either language", () => {
    for (const lang of ["en", "ar"] as const)
      expect(approvedAnswer("timing", lang)).toBe(businessXray[lang].faqs[0]?.[1]);
  });
  it("returns approved boundaries rather than model-written prose", () => {
    expect(approvedAnswer("boundaries", "en")).toBe(businessXray.en.boundaries);
    expect(
      answerSelection.safeParse({ topic: "boundaries", answer: "Guaranteed savings" }).success,
    ).toBe(false);
  });
  it("hands unsupported topics to Contact without an invented answer", () => {
    expect(approvedAnswer("contact", "en")).toBeNull();
    expect(approvedAnswer("contact", "ar")).toBeNull();
    expect(answerSelection.safeParse({ topic: "price" }).success).toBe(false);
  });
  it("rejects supplied prompts, history and oversized questions", () => {
    expect(helperInput.safeParse({ question: "Scope?", lang: "en", history: [] }).success).toBe(
      false,
    );
    expect(helperInput.safeParse({ question: "a".repeat(601), lang: "ar" }).success).toBe(false);
    expect(helperInput.safeParse({ question: "ما النطاق؟", lang: "ar" }).success).toBe(true);
  });
});
