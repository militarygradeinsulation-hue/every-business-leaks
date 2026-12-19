import { createFileRoute } from "@tanstack/react-router";

// Retired term. Chaos Theory Forensics is now part of Business Forensics.
export const Route = createFileRoute("/learn/chaos-theory-forensics")({
  server: {
    handlers: {
      GET: () =>
        new Response(null, { status: 301, headers: { location: "/learn/business-forensics" } }),
    },
  },
});
