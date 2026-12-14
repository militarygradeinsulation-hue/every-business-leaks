import { createFileRoute } from "@tanstack/react-router";
import { marketingDocument } from "@/site/forensics/pages.server";

export const Route = createFileRoute("/security")({
  staticData: { sitemap: true },
  server: { handlers: { GET: () => marketingDocument("/security") } },
});
