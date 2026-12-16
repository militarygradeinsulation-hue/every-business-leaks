import { createFileRoute } from "@tanstack/react-router";
import { auditPayment } from "@/lib/audit-payment.server";
export const Route = createFileRoute("/audit-payment")({
  staticData: { sitemap: false },
  server: { handlers: { GET: ({ request }) => auditPayment(request) } },
});
