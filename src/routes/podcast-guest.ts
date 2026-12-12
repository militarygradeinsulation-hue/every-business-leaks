import { createFileRoute } from "@tanstack/react-router";
import { submitGuestInquiry } from "@/lib/podcast-guest.server";

export const Route = createFileRoute("/podcast-guest")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      GET: () =>
        new Response(null, { status: 302, headers: { Location: "/#podcast" } }),
      POST: ({ request }) => submitGuestInquiry(request),
    },
  },
});
