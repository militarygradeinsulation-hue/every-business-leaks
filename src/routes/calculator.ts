import { createFileRoute } from "@tanstack/react-router";
import { marketingDocument } from "@/site/forensics/pages.server";

export const Route = createFileRoute("/calculator")({
  staticData: { sitemap: true },
  server: { handlers: { GET: () => marketingDocument("/calculator") } },
});
