import { createFileRoute } from "@tanstack/react-router";
import { marketingDocument } from "@/site/forensics/pages.server";

export const Route = createFileRoute("/ad-spend-to-invoices")({
  staticData: { sitemap: true },
  server: {
    handlers: { GET: () => marketingDocument("/ad-spend-to-invoices") },
  },
});
