import { createFileRoute } from "@tanstack/react-router";
import { marketingDocument } from "@/site/forensics/pages.server";
export const Route = createFileRoute("/audit-intake")({
  staticData: { sitemap: false },
  server: { handlers: { GET: () => marketingDocument("/audit-intake") } },
});
