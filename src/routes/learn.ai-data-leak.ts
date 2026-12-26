import { createFileRoute } from "@tanstack/react-router";
import { marketingDocument } from "@/site/forensics/pages.server";

export const Route = createFileRoute("/learn/ai-data-leak")({
  staticData: { sitemap: true },
  server: {
    handlers: { GET: () => marketingDocument("/learn/ai-data-leak") },
  },
});
