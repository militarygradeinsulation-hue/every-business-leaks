import { createFileRoute } from "@tanstack/react-router";
import { marketingDocument } from "@/site/forensics/pages.server";

export const Route = createFileRoute("/learn/unbilled-change-orders")({
  staticData: { sitemap: true },
  server: {
    handlers: { GET: () => marketingDocument("/learn/unbilled-change-orders") },
  },
});
