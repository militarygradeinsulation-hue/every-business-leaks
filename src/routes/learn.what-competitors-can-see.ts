import { createFileRoute } from "@tanstack/react-router";
import { marketingDocument } from "@/site/forensics/pages.server";

export const Route = createFileRoute("/learn/what-competitors-can-see")({
  staticData: { sitemap: true },
  server: {
    handlers: { GET: () => marketingDocument("/learn/what-competitors-can-see") },
  },
});
