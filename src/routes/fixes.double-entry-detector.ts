import { createFileRoute } from "@tanstack/react-router";
import { marketingDocument } from "@/site/forensics/pages.server";

export const Route = createFileRoute("/fixes/double-entry-detector")({
  staticData: { sitemap: false },
  server: { handlers: { GET: () => marketingDocument("/fixes/double-entry-detector") } },
});
