import { createFileRoute } from "@tanstack/react-router";
import { notifyPaidAudit } from "@/lib/audit-checkout.server";
import { type StripeEnv, verifyWebhook } from "@/lib/stripe.server";

// Public by design: Stripe sends no session. Every request is trusted only
// after its signature is verified.
async function handleWebhook(req: Request, env: StripeEnv) {
  const event = await verifyWebhook(req, env);
  switch (event.type) {
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded":
      // Unpaid (delayed-method) sessions are skipped inside; they return here once settled.
      await notifyPaidAudit(event.data.object, env);
      break;
    default:
      console.log("Unhandled event:", event.type);
  }
}

export const Route = createFileRoute("/api/public/payments/webhook")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      POST: async ({ request }) => {
        const rawEnv = new URL(request.url).searchParams.get("env");
        if (rawEnv !== "sandbox" && rawEnv !== "live") {
          console.error("Webhook received with invalid or missing env query parameter:", rawEnv);
          return Response.json({ received: true, ignored: "invalid env" });
        }
        try {
          await handleWebhook(request, rawEnv);
          return Response.json({ received: true });
        } catch (e) {
          console.error("Webhook error:", e instanceof Error ? e.message : "unknown");
          return new Response("Webhook error", { status: 400 });
        }
      },
    },
  },
});
