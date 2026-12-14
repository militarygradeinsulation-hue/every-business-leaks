import { createFileRoute } from "@tanstack/react-router";
import { marketingDocument } from "@/site/forensics/pages.server";

export const Route = createFileRoute("/learn/business-audit-cost")({
  staticData: { sitemap: true },
  server: { handlers: { GET: () => marketingDocument("/learn/business-audit-cost") } },
});
