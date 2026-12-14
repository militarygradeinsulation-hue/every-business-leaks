import { createFileRoute } from "@tanstack/react-router";
import { marketingDocument } from "@/site/forensics/pages.server";

export const Route = createFileRoute("/learn/find-unbilled-revenue")({
  staticData: { sitemap: true },
  server: {
    handlers: { GET: () => marketingDocument("/learn/find-unbilled-revenue") },
  },
});
