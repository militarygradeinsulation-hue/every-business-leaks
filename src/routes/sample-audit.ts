import { createFileRoute } from "@tanstack/react-router";
import { marketingDocument } from "@/site/forensics/pages.server";

export const Route = createFileRoute("/sample-audit")({
  staticData: { sitemap: true },
  server: { handlers: { GET: () => marketingDocument("/sample-audit") } },
});
