import { createFileRoute } from "@tanstack/react-router";
import { marketingDocument } from "@/site/forensics/pages.server";

export const Route = createFileRoute("/duplicate-data-entry-cost")({
  staticData: { sitemap: true },
  server: {
    handlers: { GET: () => marketingDocument("/duplicate-data-entry-cost") },
  },
});
