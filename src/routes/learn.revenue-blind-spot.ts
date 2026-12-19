import { createFileRoute } from "@tanstack/react-router";
import { marketingDocument } from "@/site/forensics/pages.server";

export const Route = createFileRoute("/learn/revenue-blind-spot")({
  staticData: { sitemap: true },
  server: {
    handlers: { GET: () => marketingDocument("/learn/revenue-blind-spot") },
  },
});
