import { createFileRoute } from "@tanstack/react-router";
import { marketingDocument } from "@/site/forensics/pages.server";

export const Route = createFileRoute("/fixes/owner-offload")({
  staticData: { sitemap: false },
  server: { handlers: { GET: () => marketingDocument("/fixes/owner-offload") } },
});
