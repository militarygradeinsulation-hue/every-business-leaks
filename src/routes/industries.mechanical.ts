import { createFileRoute } from "@tanstack/react-router";
import { marketingDocument } from "@/site/forensics/pages.server";

export const Route = createFileRoute("/industries/mechanical")({
  staticData: { sitemap: true },
  server: {
    handlers: { GET: () => marketingDocument("/industries/mechanical") },
  },
});
