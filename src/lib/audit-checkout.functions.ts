import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { auditOffer, auditPriceIds, auditReference, isAuditType } from "./audit-checkout";
import { buildStripeEnv, createStripeClient, getStripeErrorMessage } from "./stripe.server";

type CheckoutSessionResult = { clientSecret: string } | { error: string };

const notConfigured = "Online checkout is not available right now. Please request an invoice instead.";

export const createAuditCheckout = createServerFn({ method: "POST" })
  .inputValidator((data) =>
    z
      .object({
        type: z.enum(["business", "setup", "combined"]),
        origin: z.string().regex(/^https?:\/\/[A-Za-z0-9.-]+(:\d+)?$/),
      })
      .parse(data),
  )
  .handler(async ({ data }): Promise<CheckoutSessionResult> => {
    const env = buildStripeEnv();
    if (!env) return { error: notConfigured };
    try {
      const stripe = createStripeClient(env);
      const prices = await stripe.prices.list({ lookup_keys: [auditPriceIds[data.type]] });
      const price = prices.data[0];
      if (!price) throw new Error("Price not found");
      const create = (tax: boolean) =>
        stripe.checkout.sessions.create({
          line_items: [{ price: price.id, quantity: 1 }],
          mode: "payment",
          ui_mode: "embedded_page",
          return_url: data.origin + "/audit-confirmed?session_id={CHECKOUT_SESSION_ID}",
          // Consulting is a service: Stripe calculates and collects tax; filing stays with the seller.
          ...(tax && { automatic_tax: { enabled: true } }),
          payment_intent_data: { description: auditOffer(data.type).name },
          metadata: { audit: data.type },
        });
      // Stripe refuses tax calculation until the business address is saved in the
      // Stripe account. Until then, sell at the listed price without tax.
      const session = await create(true).catch((error) => {
        if (!/automatic tax/i.test(getStripeErrorMessage(error))) throw error;
        console.warn("[audit-checkout] tax calculation unavailable; checkout continues without tax");
        return create(false);
      });
      return { clientSecret: session.client_secret ?? "" };
    } catch (error) {
      return { error: getStripeErrorMessage(error) };
    }
  });

export type AuditCheckoutStatus = {
  state: "paid" | "processing" | "open";
  auditName: string;
  reference: string;
  test: boolean;
} | null;

export const getAuditCheckoutStatus = createServerFn({ method: "GET" })
  .inputValidator((data) => z.object({ sessionId: z.string().max(200) }).parse(data))
  .handler(async ({ data }): Promise<AuditCheckoutStatus> => {
    const env = buildStripeEnv();
    if (!env || !/^cs_[A-Za-z0-9_]+$/.test(data.sessionId)) return null;
    try {
      const session = await createStripeClient(env).checkout.sessions.retrieve(data.sessionId);
      const type = session.metadata?.["audit"];
      if (!isAuditType(type)) return null;
      const state =
        session.status !== "complete" ? "open" : session.payment_status === "unpaid" ? "processing" : "paid";
      return {
        state,
        auditName: auditOffer(type).name,
        reference: auditReference(session.id),
        test: env === "sandbox",
      };
    } catch (error) {
      console.error("[audit-checkout] status lookup failed:", getStripeErrorMessage(error));
      return null;
    }
  });
