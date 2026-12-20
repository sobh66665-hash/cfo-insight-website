// @vitest-environment node
import { describe, expect, it } from "vitest";
import { checkFinvariantStatements, describeFinvariantSchema } from "@/lib/financial-integrity/finvariant";
import { handleFinvariantMcp } from "@/lib/financial-integrity/mcp.server";

const validStatements = {
  periods: ["FY2025"],
  income_statement: { FY2025: { revenue: 1000, cogs: 400, gross_profit: 600, operating_expenses: 300, operating_income: 300, other_income: 0, interest_expense: 0, pretax_income: 300, tax: 60, net_income: 240, depreciation_amortization: 10 } },
  balance_sheet: { FY2025: { cash: 100, accounts_receivable: 400, total_current_assets: 500, ppe_net: 500, total_non_current_assets: 500, total_assets: 1000, total_current_liabilities: 200, total_non_current_liabilities: 200, total_liabilities: 400, common_stock: 100, retained_earnings: 500, total_equity: 600 } },
  cash_flow: { FY2025: { net_income: 240, depreciation_amortization: 10, change_in_working_capital: -150, cfo: 100, cfi: -40, cff: -30, net_change_in_cash: 30, beginning_cash: 70, ending_cash: 100 } },
};

describe("Finvariant-compatible integrity engine", () => {
  it("passes a balanced set of supplied statements", () => {
    const report = checkFinvariantStatements(validStatements);
    expect(report.ok).toBe(true);
    expect(report.counts.failed).toBe(0);
    expect(report.findings.find((f) => f.rule_id === "EQ.accounting_equation")?.status).toBe("pass");
    expect(report.findings.find((f) => f.rule_id === "FOOT.cf.net_change")?.status).toBe("pass");
  });

  it("detects a broken accounting equation and returns expected vs actual", () => {
    const broken = structuredClone(validStatements);
    broken.balance_sheet.FY2025.total_assets = 1001;
    const report = checkFinvariantStatements(broken);
    const finding = report.findings.find((f) => f.rule_id === "EQ.accounting_equation");
    expect(report.ok).toBe(false);
    expect(finding).toMatchObject({ status: "fail", expected: 1000, actual: 1001, difference: 1 });
  });

  it("skips checks when required inputs are absent instead of inventing values", () => {
    const report = checkFinvariantStatements({ periods: ["FY2025"], income_statement: { FY2025: { gross_profit: 50 } } });
    expect(report.findings[0]).toMatchObject({ rule_id: "FOOT.is.gross_profit", status: "skip" });
  });

  it("validates unknown fields, periods, finite values and tolerances", () => {
    expect(() => checkFinvariantStatements({ periods: ["FY2025"], balance_sheet: { FY2025: { mystery: 2 } } })).toThrow(/unknown fields/);
    expect(() => checkFinvariantStatements({ periods: ["FY2025"], balance_sheet: { FY2024: { cash: 2 } } })).toThrow(/unknown period/);
    expect(() => checkFinvariantStatements({ periods: ["FY2025"], balance_sheet: { FY2025: { cash: Number.NaN } } })).toThrow(/finite number/);
    expect(() => checkFinvariantStatements({ periods: ["FY2025"], abs_tol: -1 })).toThrow(/non-negative/);
  });

  it("uses the signed dividend convention in retained earnings roll-forward", () => {
    const twoPeriods = {
      periods: ["FY2024", "FY2025"],
      income_statement: { FY2025: { net_income: 120 } },
      balance_sheet: { FY2024: { retained_earnings: 400 }, FY2025: { retained_earnings: 500 } },
      cash_flow: { FY2025: { dividends_paid: -20 } },
    };
    const report = checkFinvariantStatements(twoPeriods);
    expect(report.findings.find((f) => f.rule_id === "ART.retained_earnings")?.status).toBe("pass");
  });

  it("returns a stable input fingerprint and documents limitations", () => {
    const first = checkFinvariantStatements(validStatements);
    const second = checkFinvariantStatements(validStatements);
    expect(first.provenance.input_fingerprint).toBe(second.provenance.input_fingerprint);
    expect(describeFinvariantSchema().limitations.length).toBeGreaterThan(0);
  });
});

describe("Finvariant MCP-compatible HTTP endpoint", () => {
  const send = (body: unknown) => handleFinvariantMcp(new Request("https://example.test/api/cfo/finvariant-mcp", {
    method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body),
  }));

  it("supports initialize and tools/list", async () => {
    const init = await (await send({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-03-26" } })).json();
    expect(init.result.serverInfo.name).toBe("cfo-insights-finvariant");
    const listed = await (await send({ jsonrpc: "2.0", id: 2, method: "tools/list" })).json();
    expect(listed.result.tools.map((tool: { name: string }) => tool.name)).toEqual(["describe_schema", "check_statements"]);
  });

  it("runs check_statements and returns a structured report", async () => {
    const result = await (await send({ jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "check_statements", arguments: validStatements } })).json();
    expect(result.result.structuredContent.ok).toBe(true);
  });

  it("returns tool errors safely and rejects cross-origin browser calls", async () => {
    const invalid = await (await send({ jsonrpc: "2.0", id: 4, method: "tools/call", params: { name: "check_statements", arguments: {} } })).json();
    expect(invalid.result.isError).toBe(true);
    const denied = await handleFinvariantMcp(new Request("https://example.test/api/cfo/finvariant-mcp", {
      method: "POST", headers: { "content-type": "application/json", origin: "https://attacker.test" }, body: "{}",
    }));
    expect(denied.status).toBe(403);
  });
});
