import { createFileRoute } from "@tanstack/react-router";
import { marketingDocument } from "@/site/forensics/pages.server";

export const Route = createFileRoute("/learn/contractors-lose-money-on-profitable-jobs")({
  staticData: { sitemap: true },
  server: {
    handlers: { GET: () => marketingDocument("/learn/contractors-lose-money-on-profitable-jobs") },
  },
});
