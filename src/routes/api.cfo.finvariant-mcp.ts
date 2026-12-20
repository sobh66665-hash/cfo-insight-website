import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/cfo/finvariant-mcp")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { handleFinvariantMcp } = await import("@/lib/financial-integrity/mcp.server");
        return handleFinvariantMcp(request);
      },
    },
  },
});
