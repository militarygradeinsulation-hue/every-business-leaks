import { EmbeddedCheckout, EmbeddedCheckoutProvider } from "@stripe/react-stripe-js";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useMemo, useState } from "react";
import type { AuditType } from "@/lib/audit-checkout";
import { createAuditCheckout } from "@/lib/audit-checkout.functions";
import { getStripe } from "@/lib/stripe";

/** Card form for one audit. Mount with key={type} so a new audit starts a new session. */
export function AuditEmbeddedCheckout({ type }: { type: AuditType }) {
  const create = useServerFn(createAuditCheckout);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  // The card form is browser-only; wait until the page is live in the browser.
  useEffect(() => setReady(true), []);

  const options = useMemo(
    () => ({
      fetchClientSecret: async () => {
        try {
          const result = await create({ data: { type, origin: window.location.origin } });
          if ("error" in result) throw new Error(result.error);
          if (!result.clientSecret) throw new Error("Stripe did not return a client secret");
          return result.clientSecret;
        } catch (e) {
          setError(e instanceof Error ? e.message : "Checkout could not start.");
          throw e;
        }
      },
    }),
    [create, type],
  );

  if (error)
    return (
      <div role="alert" className="p-6 text-sm text-[#3a1210]">
        <p className="font-bold">Checkout could not start.</p>
        <p className="mt-2 break-words">{error}</p>
        <a className="mt-4 inline-block font-bold underline" href={`/audit-payment?type=${type}&invoice=1`}>
          Request an invoice instead
        </a>
      </div>
    );
  if (!ready) return <p className="p-6 text-sm text-[#555]">Loading secure checkout…</p>;
  return (
    <div id="checkout">
      <EmbeddedCheckoutProvider stripe={getStripe()} options={options}>
        <EmbeddedCheckout />
      </EmbeddedCheckoutProvider>
    </div>
  );
}
