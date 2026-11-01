import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/public/business-xray-helper")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { handleHelper } = await import("@/lib/business-xray-ai/helper.server");
        return handleHelper(request);
      },
    },
  },
});
