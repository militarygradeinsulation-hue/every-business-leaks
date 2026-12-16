import { describe,it,expect } from "vitest";
import { auditPayment } from "@/lib/audit-payment.server";
describe("Audit checkout",()=>{
 const request = new Request("https://businessforensics.tech/audit-payment?type=business");
 it("falls back to an invoice until verified checkout is configured",async()=>{
 const r=auditPayment(request,{AUDIT_CHECKOUT_READY:"false",STRIPE_BUSINESS_AUDIT_PAYMENT_LINK:"https://buy.stripe.com/example"});expect(r.status).toBe(200);expect(await r.text()).toContain("Request a secure invoice");});
 it("rejects arbitrary payment hosts",()=>{expect(auditPayment(request,{AUDIT_CHECKOUT_READY:"true",STRIPE_BUSINESS_AUDIT_PAYMENT_LINK:"https://example.com/payment"}).status).toBe(200)});
 it("uses only the configured hosted payment link after enablement",()=>{const r=auditPayment(request,{AUDIT_CHECKOUT_READY:"true",STRIPE_BUSINESS_AUDIT_PAYMENT_LINK:"https://buy.stripe.com/example"});expect(r.status).toBe(303);expect(r.headers.get("Location")).toBe("https://buy.stripe.com/example")});
});
