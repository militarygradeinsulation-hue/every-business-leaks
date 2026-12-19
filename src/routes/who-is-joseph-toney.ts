import { createFileRoute } from "@tanstack/react-router";
import { marketingDocument } from "@/site/forensics/pages.server";

export const Route = createFileRoute("/who-is-joseph-toney")({
  staticData: { sitemap: true },
  server: {
    handlers: { GET: () => marketingDocument("/who-is-joseph-toney") },
  },
});
