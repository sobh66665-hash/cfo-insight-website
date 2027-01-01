import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { routeTree } from "@/routeTree.gen";

// Public website journey only. Audit workspace routes are deliberately excluded.
// This is a route-registration smoke test, not a browser/E2E or authentication test.
const publicJourneyRoutes = [
  ["/", "/"],
  ["/about", "/about"],
  ["/services", "/services"],
  ["/industries", "/industries"],
  ["/insights", "/insights/"],
  ["/insights/sample-article", "/insights/$slug"],
  ["/contact", "/contact"],
  ["/client-brief", "/client-brief"],
  ["/login", "/login"],
  ["/account", "/account"],
  ["/privacy", "/privacy"],
  ["/terms", "/terms"],
] as const;

describe("CFO public website journey routes", () => {
  it.each(publicJourneyRoutes)("matches %s to %s", (path, expectedRouteId) => {
    const router = createRouter({
      routeTree,
      context: { queryClient: new QueryClient() },
    });

    const matches = router.matchRoutes(path);
    expect(matches.at(-1)?.routeId).toBe(expectedRouteId);
    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });
});
