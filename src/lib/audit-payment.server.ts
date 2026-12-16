import { marketingDocument } from "@/site/forensics/pages.server";
// Disabled until the merchant verifies live links, price, private booking
// fulfillment and signed Stripe webhook handling.
function setting(env: unknown, key: string) {
  const value = typeof env === "object" && env !== null ? (env as Record<string,unknown>)[key] : undefined;
  return (typeof value === "string" ? value : process.env[key] ?? "").trim();
}
export function auditPayment(request: Request, env?: unknown): Response {
  const type = new URL(request.url).searchParams.get("type");
  if (type !== "business" && type !== "setup" && type !== "combined") return new Response("Choose an audit.", {status:400,headers:{"Cache-Control":"no-store","X-Robots-Tag":"noindex"}});
  const link = setting(env, type === "business" ? "STRIPE_BUSINESS_AUDIT_PAYMENT_LINK" : type === "setup" ? "STRIPE_SETUP_AUDIT_PAYMENT_LINK" : "STRIPE_COMBINED_AUDIT_PAYMENT_LINK");
  if (setting(env,"AUDIT_CHECKOUT_READY") === "true" && /^https:\/\/buy\.stripe\.com\/[A-Za-z0-9]+$/.test(link)) {
    return new Response(null,{status:303,headers:{Location:link,"Cache-Control":"no-store","X-Robots-Tag":"noindex"}});
  }
  return marketingDocument("/audit-payment?type=" + type);
}
