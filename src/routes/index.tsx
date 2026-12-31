import { businessInquiry } from "@/lib/business-inquiry.server";
import { createFileRoute } from "@tanstack/react-router";
import { redHomeDocument } from "@/site/forensics/red-home.server";

export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  server: {
    handlers: {
      GET: ({ request }) => redHomeDocument(request),
      POST: ({ request }) => businessInquiry(request),
    },
  },
});
