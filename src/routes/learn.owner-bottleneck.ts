import { createFileRoute } from "@tanstack/react-router";
import { marketingDocument } from "@/site/forensics/pages.server";

export const Route = createFileRoute("/learn/owner-bottleneck")({
  staticData: { sitemap: true },
  server: {
    handlers: { GET: () => marketingDocument("/learn/owner-bottleneck") },
  },
});
