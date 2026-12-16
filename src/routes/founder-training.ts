import { createFileRoute } from "@tanstack/react-router";
import { marketingDocument } from "@/site/forensics/pages.server";
export const Route = createFileRoute("/founder-training")({
  staticData: { sitemap: true },
  server: { handlers: { GET: () => marketingDocument("/founder-training") } },
});
