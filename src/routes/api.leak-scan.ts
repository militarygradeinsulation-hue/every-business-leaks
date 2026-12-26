import { createFileRoute } from "@tanstack/react-router";
import { leakScanRequest } from "@/lib/leak-scan-request.server";

export const Route = createFileRoute("/api/leak-scan")({
  staticData: { sitemap: false },
  server: { handlers: { POST: ({ request }) => leakScanRequest(request) } },
});
