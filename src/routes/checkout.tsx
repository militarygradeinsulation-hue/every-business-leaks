import { createFileRoute, Link } from "@tanstack/react-router";
import { AuditEmbeddedCheckout } from "@/components/audit-embedded-checkout";
import { PaymentTestModeBanner } from "@/components/payment-test-mode-banner";
import { auditOffer, isAuditType } from "@/lib/audit-checkout";
import { auditOffers } from "@/site/forensics/advisory";

export const Route = createFileRoute("/checkout")({
  staticData: { sitemap: false },
  validateSearch: (search: Record<string, unknown>): { type?: string } =>
    typeof search["type"] === "string" ? { type: search["type"] } : {},
  head: () => ({
    meta: [
      { title: "Pay for your audit | Aetheris Technology" },
      { name: "description", content: "Pay securely for your AI audit, then complete intake and book your session." },
      { property: "og:title", content: "Pay for your audit | Aetheris Technology" },
      { property: "og:description", content: "Pay securely for your AI audit, then complete intake and book your session." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: CheckoutPage,
});

const steps = ["Pay securely by card.", "Complete the short intake form.", "Book your session on the calendar."];

function CheckoutPage() {
  const { type } = Route.useSearch();
  const offer = isAuditType(type) ? auditOffer(type) : null;

  return (
    <div className="min-h-screen bg-[#060606] text-white">
      <PaymentTestModeBanner />
      <main className="mx-auto grid max-w-6xl gap-10 px-5 py-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:py-16">
        <section>
          <a href="/#audit" className="text-sm text-[#cfc7ba] underline">
            ← All audits
          </a>
          <p className="mt-8 text-xs font-bold uppercase tracking-[.2em] text-[#ff5b52]">
            Payment before booking
          </p>
          {offer && isAuditType(type) ? (
            <>
              <h1 className="mt-3 text-4xl font-extrabold uppercase tracking-tight">{offer.name}</h1>
              <p className="mt-4 text-3xl font-extrabold">{offer.price}</p>
              <p className="mt-1 text-sm text-[#cfc7ba]">{offer.duration} · one-time payment</p>
              <p className="mt-6 text-[#cfc7ba]">{offer.summary}</p>
              <h2 className="mt-9 text-sm font-bold uppercase tracking-[.15em]">What happens next</h2>
              <ol className="mt-4 space-y-3">
                {steps.map((step, i) => (
                  <li key={step} className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-sm bg-[#c8120d] text-sm font-bold">
                      {i + 1}
                    </span>
                    <span className="pt-0.5 text-[#f6efe4]">{step}</span>
                  </li>
                ))}
              </ol>
              <p className="mt-9 text-sm text-[#cfc7ba]">
                Prefer an invoice?{" "}
                <a className="text-[#f6efe4] underline" href={`/audit-payment?type=${type}&invoice=1`}>
                  Request one instead
                </a>
                .
              </p>
            </>
          ) : (
            <>
              <h1 className="mt-3 text-4xl font-extrabold uppercase tracking-tight">Choose your audit.</h1>
              <p className="mt-4 text-[#cfc7ba]">Pick the audit you want to pay for and book.</p>
            </>
          )}
        </section>

        {offer && isAuditType(type) ? (
          <section aria-label="Secure payment" className="min-h-[420px] overflow-hidden rounded-sm bg-white">
            <AuditEmbeddedCheckout key={type} type={type} />
          </section>
        ) : (
          <section aria-label="Audits" className="grid content-start gap-4">
            {auditOffers.map((o) => (
              <Link
                key={o.id}
                to="/checkout"
                search={{ type: o.id }}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 rounded-sm border border-[#f6efe4]/25 bg-[#120909] p-6 hover:border-[#ff5b52]"
              >
                <span className="min-w-0">
                  <span className="block text-lg font-extrabold uppercase">{o.name}</span>
                  <span className="mt-1 block text-sm text-[#cfc7ba]">{o.duration}</span>
                </span>
                <span className="shrink-0 text-lg font-extrabold">{o.price}</span>
              </Link>
            ))}
          </section>
        )}
      </main>
    </div>
  );
}
