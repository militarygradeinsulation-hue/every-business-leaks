import { createFileRoute } from "@tanstack/react-router";
import { marketingDocument } from "@/site/forensics/pages.server";

export const Route = createFileRoute("/fixes/call-catcher")({
  staticData: { sitemap: false },
  server: { handlers: { GET: () => marketingDocument("/fixes/call-catcher") } },
});
