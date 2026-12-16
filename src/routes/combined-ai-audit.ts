import { createFileRoute } from "@tanstack/react-router";
import { marketingDocument } from "@/site/forensics/pages.server";
export const Route = createFileRoute("/combined-ai-audit")({
  staticData: { sitemap: true },
  server: { handlers: { GET: () => marketingDocument("/combined-ai-audit") } },
});
