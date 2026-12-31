import { notifyOwner } from "@lovable.dev/email-js";
import { auditOffer, auditReference, isAuditType } from "./audit-checkout";
import type { StripeEnv } from "./stripe.server";

// The few checkout session fields fulfilment reads (Stripe sends snake_case JSON).
export interface PaidSession {
  id?: unknown;
  payment_status?: unknown;
  amount_total?: unknown;
  currency?: unknown;
  metadata?: Record<string, unknown> | null;
  customer_details?: { email?: unknown; name?: unknown } | null;
}

export interface OwnerAlert {
  subject: string;
  text: string;
  replyTo?: string;
  idempotencyKey: string;
}

/**
 * Builds the owner's "audit paid" alert, or null when the session is not a
 * settled audit purchase. "unpaid" means a delayed payment method was only
 * submitted: the alert waits for the settlement event.
 */
export function paidAuditAlert(session: PaidSession, env: StripeEnv): OwnerAlert | null {
  const id = typeof session.id === "string" ? session.id : "";
  const type = session.metadata?.["audit"];
  if (!id || !isAuditType(type) || session.payment_status === "unpaid") return null;
  const offer = auditOffer(type);
  const email = typeof session.customer_details?.email === "string" ? session.customer_details.email : "";
  const name = typeof session.customer_details?.name === "string" ? session.customer_details.name : "";
  const amount =
    typeof session.amount_total === "number"
      ? "$" + (session.amount_total / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })
      : offer.price;
  const test = env === "sandbox";
  return {
    subject: (test ? "[TEST] " : "") + "Audit paid: " + offer.name,
    text: [
      test ? "This was a TEST payment. No real money moved." : "A client paid for an audit.",
      "",
      "Audit: " + offer.name,
      "Amount: " + amount,
      "Reference: " + auditReference(id),
      "Buyer: " + (name || "Not given"),
      "Email: " + (email || "Not given"),
      "",
      "Next: the buyer was sent to the intake form and the booking calendar.",
    ].join("\n"),
    ...(email ? { replyTo: email } : {}),
    idempotencyKey: "audit-paid-" + id,
  };
}

/** Emails the project's owner once per paid session; repeats of the same session send nothing new. */
export async function notifyPaidAudit(session: PaidSession, env: StripeEnv) {
  const alert = paidAuditAlert(session, env);
  if (!alert) return { sent: false as const };
  const { idempotencyKey, ...notification } = alert;
  const result = await notifyOwner(notification, {
    apiKey: process.env["LOVABLE_API_KEY"],
    idempotencyKey,
  });
  console.log("owner notification", JSON.stringify(result));
  // A passing failure should be retried by Stripe; the key above prevents a second email.
  if (!result.sent && ["rate_limited", "request_failed", "queue_unavailable"].includes(result.reason))
    throw new Error("Owner alert not sent: " + result.reason);
  return result;
}
