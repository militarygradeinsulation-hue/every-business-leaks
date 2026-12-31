import { marketingDocument } from "@/site/forensics/pages.server";
import { buildStripeEnv } from "./stripe.server";

const headers = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };

/**
 * "Pay and book" lands here. When this build can take card payments the buyer
 * goes to the checkout page for the audit they chose; otherwise, or when they
 * ask for an invoice, they get the invoice request page.
 */
export function auditPayment(request: Request, checkoutReady = buildStripeEnv() !== null): Response {
  const params = new URL(request.url).searchParams;
  const type = params.get("type");
  if (type !== "business" && type !== "setup" && type !== "combined")
    return new Response("Choose an audit.", { status: 400, headers });
  if (checkoutReady && params.get("invoice") !== "1")
    return new Response(null, { status: 303, headers: { ...headers, Location: "/checkout?type=" + type } });
  return marketingDocument("/audit-payment?type=" + type);
}
