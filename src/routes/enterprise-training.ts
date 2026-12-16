import { createFileRoute } from "@tanstack/react-router";
import { marketingDocument } from "@/site/forensics/pages.server";
export const Route = createFileRoute("/enterprise-training")({
  staticData: { sitemap: true },
  server: { handlers: { GET: () => marketingDocument("/enterprise-training") } },
});
