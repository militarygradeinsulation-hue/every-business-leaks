import { createFileRoute } from "@tanstack/react-router";
import { marketingDocument } from "@/site/forensics/pages.server";

export const Route = createFileRoute("/learn/business-data-leak")({
  staticData: { sitemap: true },
  server: {
    handlers: { GET: () => marketingDocument("/learn/business-data-leak") },
  },
});
