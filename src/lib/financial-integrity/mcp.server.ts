import { checkFinvariantStatements, describeFinvariantSchema } from "./finvariant";

const PROTOCOL_VERSION = "2025-03-26";
const MAX_BODY_BYTES = 64 * 1024;

type JsonRpcRequest = { jsonrpc?: unknown; id?: string | number | null; method?: unknown; params?: unknown };
function rpc(id: string | number | null | undefined, result: unknown, status = 200) {
  return Response.json({ jsonrpc: "2.0", id: id ?? null, result }, { status });
}
function rpcError(id: string | number | null | undefined, code: number, message: string, status = 200) {
  return Response.json({ jsonrpc: "2.0", id: id ?? null, error: { code, message } }, { status });
}
function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

const tools = [
  {
    name: "describe_schema",
    description: "Return the canonical statement fields, sign conventions, invariants and limitations. Call before check_statements.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    name: "check_statements",
    description: "Run deterministic financial statement integrity checks. Supply canonical statement values; missing inputs are skipped, not assumed to be zero. No data is stored.",
    inputSchema: {
      type: "object",
      properties: {
        periods: { type: "array", minItems: 1, items: { type: "string" } },
        income_statement: { type: "object" },
        balance_sheet: { type: "object" },
        cash_flow: { type: "object" },
        abs_tol: { type: "number", minimum: 0, default: 0.5 },
        rel_tol: { type: "number", minimum: 0, default: 0.0001 },
      },
      required: ["periods"],
      additionalProperties: false,
    },
  },
];

export async function handleFinvariantMcp(request: Request): Promise<Response> {
  if (request.method !== "POST") return new Response("Method not allowed.", { status: 405 });
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin)
    return Response.json({ error: "Request not allowed." }, { status: 403 });
  if (!request.headers.get("content-type")?.includes("application/json"))
    return Response.json({ error: "JSON required." }, { status: 400 });
  const raw = await request.text();
  if (new TextEncoder().encode(raw).byteLength > MAX_BODY_BYTES)
    return Response.json({ error: "Request is too large." }, { status: 413 });
  let message: JsonRpcRequest;
  try {
    message = JSON.parse(raw) as JsonRpcRequest;
  } catch {
    return rpcError(null, -32700, "Parse error.");
  }
  if (!isObject(message) || message.jsonrpc !== "2.0" || typeof message.method !== "string")
    return rpcError(message?.id as string | number | null | undefined, -32600, "Invalid Request.");

  const id = message.id as string | number | null | undefined;
  const params = isObject(message.params) ? message.params : {};
  switch (message.method) {
    case "initialize":
      return rpc(id, {
        protocolVersion: PROTOCOL_VERSION,
        capabilities: { tools: {} },
        serverInfo: { name: "cfo-insights-finvariant", version: "0.1.0" },
        instructions: "Read-only deterministic statement validation. No persistence, file access, or external network calls.",
      });
    case "notifications/initialized":
    case "notifications/cancelled":
      return new Response(null, { status: 202 });
    case "ping":
      return rpc(id, {});
    case "tools/list":
      return rpc(id, { tools });
    case "tools/call": {
      const name = params["name"];
      const args = params["arguments"] ?? {};
      if (name === "describe_schema") {
        return rpc(id, { content: [{ type: "text", text: JSON.stringify(describeFinvariantSchema()) }], structuredContent: describeFinvariantSchema() });
      }
      if (name === "check_statements") {
        try {
          const report = checkFinvariantStatements(args);
          return rpc(id, { content: [{ type: "text", text: JSON.stringify(report) }], structuredContent: report, isError: false });
        } catch (error) {
          const messageText = error instanceof Error ? error.message : "Invalid financial statement input.";
          return rpc(id, { content: [{ type: "text", text: messageText }], isError: true });
        }
      }
      return rpc(id, { content: [{ type: "text", text: `Unknown tool: ${String(name)}` }], isError: true });
    }
    default:
      return rpcError(id, -32601, "Method not found.");
  }
}
