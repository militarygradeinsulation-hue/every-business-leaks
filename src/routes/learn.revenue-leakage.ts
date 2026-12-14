import { createFileRoute } from "@tanstack/react-router";
import { marketingDocument } from "@/site/forensics/pages.server";

export const Route = createFileRoute("/learn/revenue-leakage")({
  staticData: { sitemap: true },
  server: {
    handlers: { GET: () => marketingDocument("/learn/revenue-leakage") },
  },
});
