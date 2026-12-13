import { createFileRoute } from "@tanstack/react-router";
import { marketingDocument } from "@/site/forensics/pages.server";

export const Route = createFileRoute("/work")({
  staticData: { sitemap: true },
  server: {
    handlers: { GET: () => marketingDocument("/work") },
  },
});
