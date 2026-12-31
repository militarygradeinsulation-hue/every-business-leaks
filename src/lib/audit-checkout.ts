// Client-safe facts shared by the checkout page, server functions and webhook.
import { auditOffers } from "@/site/forensics/advisory";

export type AuditType = "business" | "setup" | "combined";

// Permanent price keys in the payment catalog. Never rename one.
export const auditPriceIds: Record<AuditType, string> = {
  business: "price_ai_business_audit",
  setup: "price_ai_setup_audit",
  combined: "price_combined_ai_audit",
};

export const isAuditType = (value: unknown): value is AuditType =>
  value === "business" || value === "setup" || value === "combined";

export function auditOffer(type: AuditType) {
  // Every audit type has an offer; the fallback only satisfies strict indexing.
  return auditOffers.find((o) => o.id === type) ?? auditOffers[0];
}

export const auditBookingUrl = "https://cal.com/aetheristechnology/dean-network-meeting";

/** Short reference the buyer quotes on the intake form and the owner sees in the alert. */
export const auditReference = (sessionId: string) => "AUD-" + sessionId.slice(-8).toUpperCase();
