import { createFileRoute } from "@tanstack/react-router";
import { marketingDocument } from "@/site/forensics/pages.server";

export const Route = createFileRoute("/industries/roofing")({
  staticData: { sitemap: true },
  server: {
    handlers: { GET: () => marketingDocument("/industries/roofing") },
  },
});
