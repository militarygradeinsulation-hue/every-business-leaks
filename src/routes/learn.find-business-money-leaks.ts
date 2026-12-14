import { createFileRoute } from "@tanstack/react-router";
import { marketingDocument } from "@/site/forensics/pages.server";

export const Route = createFileRoute("/learn/find-business-money-leaks")({
  staticData: { sitemap: true },
  server: { handlers: { GET: () => marketingDocument("/learn/find-business-money-leaks") } },
});
