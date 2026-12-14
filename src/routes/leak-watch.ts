import { createFileRoute } from "@tanstack/react-router";
import { marketingDocument } from "@/site/forensics/pages.server";

export const Route = createFileRoute("/leak-watch")({
  staticData: { sitemap: true },
  server: { handlers: { GET: () => marketingDocument("/leak-watch") } },
});
