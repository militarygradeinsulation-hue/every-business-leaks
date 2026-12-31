import { describe, it, expect } from "vitest";
import { auditPayment } from "@/lib/audit-payment.server";
import { auditPriceIds } from "@/lib/audit-checkout";
import { paidAuditAlert } from "@/lib/audit-checkout.server";
import { buildStripeEnv } from "@/lib/stripe.server";

const url = (query: string) => new Request("https://businessforensics.tech/audit-payment?" + query);

describe("Audit checkout", () => {
  it("falls back to an invoice when card checkout is not set up", async () => {
    const r = auditPayment(url("type=business"), false);
    expect(r.status).toBe(200);
    expect(await r.text()).toContain("Request a secure invoice");
  });

  it("sends each audit to its own checkout", () => {
    for (const type of ["business", "setup", "combined"]) {
      const r = auditPayment(url("type=" + type), true);
      expect(r.status).toBe(303);
      expect(r.headers.get("Location")).toBe("/checkout?type=" + type);
    }
  });

  it("rejects an unknown audit", () => {
    expect(auditPayment(url("type=free"), true).status).toBe(400);
  });

  it("still offers an invoice on request and quotes the chosen package", async () => {
    const r = auditPayment(url("type=combined&invoice=1"), true);
    expect(r.status).toBe(200);
    expect(r.headers.get("Cache-Control")).toContain("no-store");
    expect(r.headers.get("X-Robots-Tag")).toContain("noindex");
    const html = await r.text();
    expect(html).toContain("Combined AI Audit ($2,000 flat)");
    expect(html).toContain('data-topic="Combined AI Audit"');
  });

  it("charges each audit with its own catalog price", () => {
    expect(auditPriceIds).toEqual({
      business: "price_ai_business_audit",
      setup: "price_ai_setup_audit",
      combined: "price_combined_ai_audit",
    });
  });

  it("takes the payment environment from the build, never live by default", () => {
    expect(buildStripeEnv("pk_test_abc")).toBe("sandbox");
    expect(buildStripeEnv("pk_live_abc")).toBe("live");
    expect(buildStripeEnv("")).toBeNull();
    expect(buildStripeEnv("sk_live_abc")).toBeNull();
  });
});

describe("Paid audit alert", () => {
  const session = {
    id: "cs_test_a1b2c3d4e5f6g7h8",
    payment_status: "paid",
    amount_total: 200000,
    metadata: { audit: "combined" },
    customer_details: { email: "owner@example.com", name: "Pat Owner" },
  };

  it("tells the owner which audit was paid, by whom and for how much", () => {
    const alert = paidAuditAlert(session, "live");
    expect(alert?.subject).toBe("Audit paid: Combined AI Audit");
    expect(alert?.text).toContain("Amount: $2,000.00");
    expect(alert?.text).toContain("Reference: AUD-E5F6G7H8");
    expect(alert?.replyTo).toBe("owner@example.com");
    expect(alert?.idempotencyKey).toBe("audit-paid-cs_test_a1b2c3d4e5f6g7h8");
  });

  it("marks test payments so they are never mistaken for a sale", () => {
    expect(paidAuditAlert(session, "sandbox")?.subject).toBe("[TEST] Audit paid: Combined AI Audit");
  });

  it("waits for settlement before announcing a delayed payment", () => {
    expect(paidAuditAlert({ ...session, payment_status: "unpaid" }, "live")).toBeNull();
  });

  it("ignores payments that are not for an audit", () => {
    expect(paidAuditAlert({ ...session, metadata: {} }, "live")).toBeNull();
  });
});
