import { createFileRoute } from "@tanstack/react-router";
import { marketingDocument } from "@/site/forensics/pages.server";

export const Route = createFileRoute("/learn/business-forensics-vs-consulting")({
  staticData: { sitemap: true },
  server: {
    handlers: { GET: () => marketingDocument("/learn/business-forensics-vs-consulting") },
  },
});
