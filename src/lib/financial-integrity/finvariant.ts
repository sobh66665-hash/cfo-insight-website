/**
 * Finvariant-compatible deterministic statement checks.
 *
 * This TypeScript adapter mirrors the published Finvariant 0.1 canonical
 * schema and invariant catalogue so CFO Insights can run checks without a
 * Python subprocess, external service, database write, or third-party API.
 * It is not the upstream Python package.
 */

export type StatementTable = Record<string, Record<string, number>>;
export interface StatementsInput {
  periods: string[];
  income_statement?: StatementTable;
  balance_sheet?: StatementTable;
  cash_flow?: StatementTable;
  abs_tol?: number;
  rel_tol?: number;
}
export type FindingStatus = "pass" | "fail" | "skip";
export interface Finding {
  rule_id: string;
  description: string;
  statement: string;
  period: string;
  status: FindingStatus;
  severity: "error" | "warning";
  expected?: number;
  actual?: number;
  difference?: number;
  message?: string;
}
export interface IntegrityReport {
  ok: boolean;
  verdict: string;
  counts: { checks: number; passed: number; failed: number; skipped: number };
  findings: Finding[];
  provenance: {
    engine: "finvariant-compatible-ts";
    version: "0.1.0";
    periods: string[];
    abs_tol: number;
    rel_tol: number;
    input_fingerprint: string;
  };
}

const IS_RELATIONS: Array<[string, string[], string[]]> = [
  ["gross_profit", ["revenue"], ["cogs"]],
  ["operating_income", ["gross_profit"], ["operating_expenses"]],
  ["pretax_income", ["operating_income", "other_income"], ["interest_expense"]],
  ["net_income", ["pretax_income"], ["tax"]],
];
const IS_FIELDS = new Set([
  "revenue", "cogs", "gross_profit", "operating_expenses", "operating_income",
  "other_income", "interest_expense", "pretax_income", "tax", "net_income",
  "depreciation_amortization",
]);
const BS_SECTIONS: Record<string, string[]> = {
  total_current_assets: ["cash", "short_term_investments", "accounts_receivable", "inventory", "prepaid_expenses", "other_current_assets"],
  total_non_current_assets: ["ppe_net", "goodwill", "intangible_assets", "long_term_investments", "deferred_tax_assets", "other_non_current_assets"],
  total_current_liabilities: ["accounts_payable", "short_term_debt", "accrued_liabilities", "deferred_revenue", "current_portion_long_term_debt", "other_current_liabilities"],
  total_non_current_liabilities: ["long_term_debt", "deferred_tax_liabilities", "pension_liabilities", "other_non_current_liabilities"],
  total_equity: ["common_stock", "additional_paid_in_capital", "retained_earnings", "treasury_stock", "accumulated_oci", "minority_interest", "other_equity"],
};
const BS_TOTALS: Record<string, string[]> = {
  total_assets: ["total_current_assets", "total_non_current_assets"],
  total_liabilities: ["total_current_liabilities", "total_non_current_liabilities"],
};
const BS_FIELDS = new Set([
  ...Object.keys(BS_SECTIONS), ...Object.values(BS_SECTIONS).flat(),
  ...Object.keys(BS_TOTALS), ...Object.values(BS_TOTALS).flat(),
  "total_liabilities", "total_assets",
]);
const CF_SECTIONS: Record<string, string[]> = {
  cfo: ["net_income", "depreciation_amortization", "stock_based_compensation", "deferred_taxes", "change_in_accounts_receivable", "change_in_inventory", "change_in_accounts_payable", "change_in_working_capital", "other_operating"],
  cfi: ["capex", "acquisitions", "divestitures", "purchases_of_investments", "sales_of_investments", "other_investing"],
  cff: ["debt_issued", "debt_repaid", "equity_issued", "share_buybacks", "dividends_paid", "other_financing"],
};
const CF_FIELDS = new Set([
  ...Object.keys(CF_SECTIONS), ...Object.values(CF_SECTIONS).flat(),
  "fx_effect", "net_change_in_cash", "beginning_cash", "ending_cash",
]);

const IS_DESCRIPTIONS: Record<string, string> = {
  gross_profit: "gross profit = revenue - cogs",
  operating_income: "operating income = gross profit - operating expenses",
  pretax_income: "pretax income = operating income + other income - interest",
  net_income: "net income = pretax income - tax",
};
const BS_DESCRIPTIONS: Record<string, string> = {
  total_current_assets: "current assets foot",
  total_non_current_assets: "non-current assets foot",
  total_current_liabilities: "current liabilities foot",
  total_non_current_liabilities: "non-current liabilities foot",
  total_equity: "equity foots",
};
const CF_DESCRIPTIONS: Record<string, string> = {
  cfo: "operating cash flow foots",
  cfi: "investing cash flow foots",
  cff: "financing cash flow foots",
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function canonical(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`;
  if (isRecord(value)) {
    return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${canonical(value[key])}`).join(",")}}`;
  }
  return JSON.stringify(value) ?? "null";
}
// Deterministic non-cryptographic fingerprint for report reproducibility only.
function fingerprint(value: unknown): string {
  const input = canonical(value);
  let hash = 0xcbf29ce484222325n;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= BigInt(input.charCodeAt(i));
    hash = BigInt.asUintN(64, hash * 0x100000001b3n);
  }
  return hash.toString(16).padStart(16, "0");
}
function validateTable(name: string, table: unknown, valid: Set<string>, periods: Set<string>): StatementTable {
  if (table === undefined) return {};
  if (!isRecord(table)) throw new Error(`${name} must be an object keyed by period.`);
  const output: StatementTable = {};
  for (const [period, rawValues] of Object.entries(table)) {
    if (!periods.has(period)) throw new Error(`${name} contains unknown period "${period}".`);
    if (!isRecord(rawValues)) throw new Error(`${name}[${period}] must be an object.`);
    const unknown = Object.keys(rawValues).filter((key) => !valid.has(key)).sort();
    if (unknown.length) throw new Error(`${name}[${period}] has unknown fields: ${unknown.join(", ")}.`);
    const values: Record<string, number> = {};
    for (const [key, value] of Object.entries(rawValues)) {
      if (typeof value !== "number" || !Number.isFinite(value))
        throw new Error(`${name}[${period}].${key} must be a finite number.`);
      values[key] = value;
    }
    output[period] = values;
  }
  return output;
}
function sum(values: Record<string, number>, keys: string[]): number {
  return keys.reduce((total, key) => total + (values[key] ?? 0), 0);
}
function addCheck(
  findings: Finding[], rule_id: string, description: string, statement: string,
  period: string, expected: number, actual: number, absTol: number, relTol: number,
  severity: "error" | "warning" = "error",
) {
  const difference = actual - expected;
  const status = Math.abs(difference) <= Math.max(absTol, relTol * Math.abs(expected)) ? "pass" : "fail";
  findings.push({ rule_id, description, statement, period, status, severity,
    expected: Number(expected.toFixed(6)), actual: Number(actual.toFixed(6)),
    difference: Number(difference.toFixed(6)) });
}
function addSkip(findings: Finding[], rule_id: string, description: string, statement: string, period: string, message: string) {
  findings.push({ rule_id, description, statement, period, status: "skip", severity: "error", message });
}

export function describeFinvariantSchema() {
  return {
    engine: "finvariant-compatible-ts",
    version: "0.1.0",
    statements: {
      income_statement: [...IS_FIELDS].sort(),
      balance_sheet: [...BS_FIELDS].sort(),
      cash_flow: [...CF_FIELDS].sort(),
    },
    sign_convention: {
      income_statement: "Revenue positive; expenses (cogs, operating_expenses, interest_expense, tax) entered as positive magnitudes.",
      balance_sheet: "Line items are positive as normally presented; treasury_stock and accumulated deficit may be negative.",
      cash_flow: "Amounts are signed by their effect on cash: inflows positive, outflows negative. Dividends_paid is negative when paid.",
    },
    invariants: [
      "Income statement subtotals: gross profit, operating income, pretax income, net income.",
      "Balance sheet section footing and totals.",
      "Assets = liabilities + equity.",
      "Cash flow section footing and net change = CFO + CFI + CFF + FX effect.",
      "Cash-flow opening/closing cash ties to the current and prior balance sheets.",
      "Net income and depreciation articulation; retained earnings roll-forward.",
    ],
    limitations: [
      "One entity and one currency per request; no consolidation or currency translation.",
      "This engine verifies supplied canonical numbers; it does not parse files, classify accounts, or create statements.",
      "Missing inputs are skipped rather than assumed to be zero.",
      "Partial subtotal line items are summed as supplied; provide complete sections for meaningful footing checks.",
      "Retained earnings uses the cash-flow dividends_paid sign convention and does not model share buybacks charged to retained earnings.",
    ],
  };
}

export function checkFinvariantStatements(input: unknown): IntegrityReport {
  if (!isRecord(input)) throw new Error("Input must be a JSON object.");
  const periodsRaw = input["periods"];
  if (!Array.isArray(periodsRaw) || periodsRaw.length === 0 || !periodsRaw.every((p) => typeof p === "string" && p.trim().length > 0))
    throw new Error("periods must be a non-empty array of period labels.");
  const periods = periodsRaw as string[];
  if (new Set(periods).size !== periods.length) throw new Error("periods must be unique.");
  const absTol = input["abs_tol"] === undefined ? 0.5 : input["abs_tol"];
  const relTol = input["rel_tol"] === undefined ? 1e-4 : input["rel_tol"];
  if (typeof absTol !== "number" || !Number.isFinite(absTol) || absTol < 0 ||
      typeof relTol !== "number" || !Number.isFinite(relTol) || relTol < 0)
    throw new Error("abs_tol and rel_tol must be finite non-negative numbers.");
  const known = new Set(periods);
  const is = validateTable("income_statement", input["income_statement"], IS_FIELDS, known);
  const bs = validateTable("balance_sheet", input["balance_sheet"], BS_FIELDS, known);
  const cf = validateTable("cash_flow", input["cash_flow"], CF_FIELDS, known);
  const findings: Finding[] = [];

  for (let i = 0; i < periods.length; i += 1) {
    const period = periods[i]!;
    const income = is[period] ?? {};
    const balance = bs[period] ?? {};
    const cash = cf[period] ?? {};
    const previous = i > 0 ? periods[i - 1]! : undefined;
    const previousBalance = previous ? (bs[previous] ?? {}) : undefined;

    for (const [target, plus, minus] of IS_RELATIONS) {
      if (!(target in income)) continue;
      if (!(plus[0]! in income)) {
        addSkip(findings, `FOOT.is.${target}`, IS_DESCRIPTIONS[target]!, "IS", period, `${plus[0]} not provided`);
        continue;
      }
      addCheck(findings, `FOOT.is.${target}`, IS_DESCRIPTIONS[target]!, "IS", period,
        sum(income, plus) - sum(income, minus), income[target]!, absTol, relTol);
    }
    for (const [subtotal, items] of Object.entries(BS_SECTIONS)) {
      if (!(subtotal in balance)) continue;
      const present = items.filter((key) => key in balance);
      if (!present.length) {
        addSkip(findings, `FOOT.bs.${subtotal}`, BS_DESCRIPTIONS[subtotal]!, "BS", period, "no line items provided");
        continue;
      }
      addCheck(findings, `FOOT.bs.${subtotal}`, BS_DESCRIPTIONS[subtotal]!, "BS", period,
        sum(balance, present), balance[subtotal]!, absTol, relTol);
    }
    for (const [total, parts] of Object.entries(BS_TOTALS)) {
      if (total in balance && parts.every((key) => key in balance))
        addCheck(findings, `FOOT.bs.${total}`, `${total} = ${parts.join(" + ")}`, "BS", period,
          sum(balance, parts), balance[total]!, absTol, relTol);
    }
    if (["total_assets", "total_liabilities", "total_equity"].every((key) => key in balance))
      addCheck(findings, "EQ.accounting_equation", "assets = liabilities + equity", "BS", period,
        balance["total_liabilities"]! + balance["total_equity"]!, balance["total_assets"]!, absTol, relTol);

    for (const [subtotal, items] of Object.entries(CF_SECTIONS)) {
      if (!(subtotal in cash)) continue;
      const present = items.filter((key) => key in cash);
      if (!present.length) {
        addSkip(findings, `FOOT.cf.${subtotal}`, CF_DESCRIPTIONS[subtotal]!, "CF", period, "no line items provided");
        continue;
      }
      addCheck(findings, `FOOT.cf.${subtotal}`, CF_DESCRIPTIONS[subtotal]!, "CF", period,
        sum(cash, present), cash[subtotal]!, absTol, relTol);
    }
    if (["cfo", "cfi", "cff", "net_change_in_cash"].every((key) => key in cash))
      addCheck(findings, "FOOT.cf.net_change", "net change in cash = cfo + cfi + cff + fx_effect", "CF", period,
        cash["cfo"]! + cash["cfi"]! + cash["cff"]! + (cash["fx_effect"] ?? 0), cash["net_change_in_cash"]!, absTol, relTol);
    if (["net_change_in_cash", "beginning_cash", "ending_cash"].every((key) => key in cash))
      addCheck(findings, "CASH.net_change_ties", "net change = ending cash - beginning cash", "CF", period,
        cash["ending_cash"]! - cash["beginning_cash"]!, cash["net_change_in_cash"]!, absTol, relTol);
    if ("ending_cash" in cash && "cash" in balance)
      addCheck(findings, "CASH.ending_ties", "cash flow ending cash = balance sheet cash", "BS/CF", period,
        balance["cash"]!, cash["ending_cash"]!, absTol, relTol);
    if (previousBalance && "beginning_cash" in cash && "cash" in previousBalance)
      addCheck(findings, "CASH.beginning_ties", "beginning cash = prior period balance sheet cash", "BS/CF", period,
        previousBalance["cash"]!, cash["beginning_cash"]!, absTol, relTol);
    if ("net_income" in income && "net_income" in cash)
      addCheck(findings, "ART.net_income", "net income agrees between income statement and cash flow", "IS/CF", period,
        income["net_income"]!, cash["net_income"]!, absTol, relTol);
    const netIncome = income["net_income"] ?? cash["net_income"];
    if (previousBalance && "retained_earnings" in balance && "retained_earnings" in previousBalance && netIncome !== undefined)
      addCheck(findings, "ART.retained_earnings", "retained earnings = prior + net income + signed dividends paid", "BS", period,
        previousBalance["retained_earnings"]! + netIncome + (cash["dividends_paid"] ?? 0),
        balance["retained_earnings"]!, absTol, relTol);
    if ("depreciation_amortization" in cash && "depreciation_amortization" in income)
      addCheck(findings, "ART.depreciation", "depreciation agrees between income statement and cash flow", "IS/CF", period,
        income["depreciation_amortization"]!, cash["depreciation_amortization"]!, absTol, relTol, "warning");
  }

  const counts = {
    checks: findings.length,
    passed: findings.filter((f) => f.status === "pass").length,
    failed: findings.filter((f) => f.status === "fail").length,
    skipped: findings.filter((f) => f.status === "skip").length,
  };
  return {
    ok: counts.failed === 0,
    verdict: counts.failed === 0 ? "PASS - supplied statements have no failed checks" : "FAIL - supplied statements do not tie out",
    counts,
    findings,
    provenance: {
      engine: "finvariant-compatible-ts",
      version: "0.1.0",
      periods: [...periods],
      abs_tol: absTol,
      rel_tol: relTol,
      input_fingerprint: fingerprint({ periods, income_statement: is, balance_sheet: bs, cash_flow: cf }),
    },
  };
}
