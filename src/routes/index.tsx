import { businessInquiry } from "@/lib/business-inquiry.server";
import { createFileRoute } from "@tanstack/react-router";
import { marketingDocument } from "@/site/forensics/pages.server";

export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  server: {
    handlers: {
      GET: () => marketingDocument("/"),
      POST: ({ request }) => businessInquiry(request),
    },
  },
});
