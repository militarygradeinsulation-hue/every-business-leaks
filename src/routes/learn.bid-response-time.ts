import { createFileRoute } from "@tanstack/react-router";
import { marketingDocument } from "@/site/forensics/pages.server";

export const Route = createFileRoute("/learn/bid-response-time")({
  staticData: { sitemap: true },
  server: {
    handlers: { GET: () => marketingDocument("/learn/bid-response-time") },
  },
});
