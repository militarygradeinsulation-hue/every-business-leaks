import { loadStripe, type Stripe } from "@stripe/stripe-js";

const clientToken = import.meta.env["VITE_PAYMENTS_CLIENT_TOKEN"] as string | undefined;

// Missing or unknown token is a setup error; never fall through to live.
function assertConfigured() {
  if (clientToken?.startsWith("pk_test_") || clientToken?.startsWith("pk_live_")) return;
  throw new Error(
    "Stripe payments are not configured for this build. " +
      "Complete Stripe go-live in your Lovable project to enable production checkout.",
  );
}

let stripePromise: Promise<Stripe | null> | null = null;

export function getStripe(): Promise<Stripe | null> {
  if (!stripePromise) {
    assertConfigured();
    stripePromise = loadStripe(clientToken as string);
  }
  return stripePromise;
}
