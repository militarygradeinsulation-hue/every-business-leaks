import { createFileRoute } from "@tanstack/react-router";
import { marketingDocument } from "@/site/forensics/pages.server";
export const Route = createFileRoute("/ai-setup-audit")({
  staticData: { sitemap: true },
  server: { handlers: { GET: () => marketingDocument("/ai-setup-audit") } },
});
