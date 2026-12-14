import { createFileRoute } from "@tanstack/react-router";
import { marketingDocument } from "@/site/forensics/pages.server";

export const Route = createFileRoute("/industries/plumbing")({
  staticData: { sitemap: true },
  server: {
    handlers: { GET: () => marketingDocument("/industries/plumbing") },
  },
});
