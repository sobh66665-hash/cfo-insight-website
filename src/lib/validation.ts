import { z } from "zod";

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(100),
  email: z.string().trim().email("Please enter a valid email").max(255),
  company: z.string().trim().max(120).optional().or(z.literal("")),
  message: z.string().trim().min(10, "Please write at least 10 characters").max(2000),
});

export const revenueRanges = ["pre-revenue", "<1m", "1-5m", "5-20m", "20-50m", ">50m"] as const;

export const briefStep1 = z.object({
  companyName: z.string().trim().min(2, "Company name is required").max(150),
  industry: z.string().trim().min(2, "Industry is required").max(100),
  annualRevenueRange: z.enum(revenueRanges, { errorMap: () => ({ message: "Select a revenue range" }) }),
});

export const briefStep2 = z.object({
  primaryFinancialGoals: z.string().trim().min(10, "Please describe your goals (10+ characters)").max(1500),
  currentFinancialChallenges: z.string().trim().max(1500).optional().or(z.literal("")),
});

export const briefStep3 = z.object({
  taxJurisdiction: z.string().trim().min(2, "Tax jurisdiction is required").max(100),
  consent: z.literal(true, { errorMap: () => ({ message: "Please acknowledge the privacy notice" }) }),
});

export const clientBriefSchema = briefStep1.merge(briefStep2).merge(briefStep3);

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export function fieldErrors(err: z.ZodError) {
  const out: Record<string, string> = {};
  for (const i of err.issues) {
    const k = String(i.path[0]);
    if (!out[k]) out[k] = i.message;
  }
  return out;
}
