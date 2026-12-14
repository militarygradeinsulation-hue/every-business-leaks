import { createFileRoute } from "@tanstack/react-router";
import { marketingDocument } from "@/site/forensics/pages.server";

export const Route = createFileRoute("/fixes/payment-watch")({
  staticData: { sitemap: true },
  server: { handlers: { GET: () => marketingDocument("/fixes/payment-watch") } },
});
