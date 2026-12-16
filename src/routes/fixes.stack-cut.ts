import { createFileRoute } from "@tanstack/react-router";
import { marketingDocument } from "@/site/forensics/pages.server";

export const Route = createFileRoute("/fixes/stack-cut")({
  staticData: { sitemap: false },
  server: { handlers: { GET: () => marketingDocument("/fixes/stack-cut") } },
});
