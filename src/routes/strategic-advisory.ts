import { createFileRoute } from "@tanstack/react-router";
import { marketingDocument } from "@/site/forensics/pages.server";
export const Route = createFileRoute("/strategic-advisory")({
  staticData: { sitemap: true },
  server: { handlers: { GET: () => marketingDocument("/strategic-advisory") } },
});
