import { createFileRoute } from "@tanstack/react-router";
import { marketingDocument } from "@/site/forensics/pages.server";

export const Route = createFileRoute("/margin-leak-audit")({
  staticData: { sitemap: true },
  server: { handlers: { GET: () => marketingDocument("/margin-leak-audit") } },
});
