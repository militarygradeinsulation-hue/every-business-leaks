import { createFileRoute } from "@tanstack/react-router";
import { marketingDocument } from "@/site/forensics/pages.server";

export const Route = createFileRoute("/learn/chaos-theory-forensics")({
  staticData: { sitemap: false },
  server: {
    handlers: { GET: () => marketingDocument("/learn/chaos-theory-forensics") },
  },
});
