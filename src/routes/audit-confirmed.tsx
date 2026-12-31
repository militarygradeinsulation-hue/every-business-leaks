import { createFileRoute, type ErrorComponentProps } from "@tanstack/react-router";
import { PaymentTestModeBanner } from "@/components/payment-test-mode-banner";
import { auditBookingUrl } from "@/lib/audit-checkout";
import { getAuditCheckoutStatus } from "@/lib/audit-checkout.functions";

export const Route = createFileRoute("/audit-confirmed")({
  staticData: { sitemap: false },
  validateSearch: (search: Record<string, unknown>): { session_id?: string } =>
    typeof search["session_id"] === "string" ? { session_id: search["session_id"] } : {},
  loaderDeps: ({ search }) => ({ sessionId: search.session_id }),
  loader: ({ deps }) => (deps.sessionId ? getAuditCheckoutStatus({ data: { sessionId: deps.sessionId } }) : null),
  head: () => ({
    meta: [
      { title: "Audit payment | Aetheris Technology" },
      { name: "description", content: "Your audit payment status, intake form and booking calendar." },
      { property: "og:title", content: "Audit payment | Aetheris Technology" },
      { property: "og:description", content: "Your audit payment status, intake form and booking calendar." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AuditConfirmed,
  errorComponent: ConfirmError,
  notFoundComponent: () => <Shell title="We couldn’t find that payment." />,
});

const button =
  "inline-flex min-h-12 items-center justify-center rounded-sm px-6 py-3 text-sm font-bold";

function Shell({ title, eyebrow = "Audit payment", children }: { title: string; eyebrow?: string; children?: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#060606] text-white">
      <PaymentTestModeBanner />
      <main className="mx-auto max-w-2xl px-5 py-14">
        <p className="text-xs font-bold uppercase tracking-[.2em] text-[#ff5b52]">{eyebrow}</p>
        <h1 className="mt-3 text-4xl font-extrabold uppercase tracking-tight">{title}</h1>
        {children ?? (
          <>
            <p className="mt-5 text-[#cfc7ba]">
              If you paid and landed here, your payment is safe. Contact us and we will confirm it.
            </p>
            <a href="/#audit" className={`${button} mt-8 bg-[#c8120d] text-white`}>
              See the audits
            </a>
          </>
        )}
      </main>
    </div>
  );
}

function ConfirmError({ error }: ErrorComponentProps) {
  console.error(error);
  return <Shell title="We couldn’t check that payment." />;
}

function AuditConfirmed() {
  const status = Route.useLoaderData();
  if (!status) return <Shell title="We couldn’t find that payment." />;
  if (status.state === "open")
    return (
      <Shell title="Payment not completed.">
        <p className="mt-5 text-[#cfc7ba]">No charge was made for your {status.auditName}.</p>
        <a href="/#audit" className={`${button} mt-8 bg-[#c8120d] text-white`}>
          Back to the audits
        </a>
      </Shell>
    );
  if (status.state === "processing")
    return (
      <Shell title="Payment is processing.">
        <p className="mt-5 text-[#cfc7ba]">
          Your bank is still confirming payment for your {status.auditName}. Keep this reference:{" "}
          <strong className="text-white">{status.reference}</strong>. Intake and booking open once it clears.
        </p>
      </Shell>
    );
  return (
    <Shell eyebrow={status.test ? "Test payment received" : "Payment received"} title="You’re in. Two steps left.">
      <p className="mt-5 text-[#cfc7ba]">
        Thank you for booking the {status.auditName}. Your receipt reference is{" "}
        <strong className="text-white">{status.reference}</strong>. You will need it on the intake form.
      </p>
      <ol className="mt-9 space-y-5">
        <li className="rounded-sm border border-[#f6efe4]/25 bg-[#120909] p-6">
          <h2 className="text-lg font-extrabold uppercase">1. Complete your intake</h2>
          <p className="mt-2 text-sm text-[#cfc7ba]">
            Tell us about your business so the session starts with answers, not questions.
          </p>
          <a href="/audit-intake" className={`${button} mt-5 bg-[#c8120d] text-white`}>
            Open the intake form
          </a>
        </li>
        <li className="rounded-sm border border-[#f6efe4]/25 bg-[#120909] p-6">
          <h2 className="text-lg font-extrabold uppercase">2. Book your session</h2>
          <p className="mt-2 text-sm text-[#cfc7ba]">Pick a time that works for you on the calendar.</p>
          <a
            href={auditBookingUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`${button} mt-5 border border-[#f6efe4]/40 text-[#f6efe4]`}
          >
            Open the booking calendar
          </a>
        </li>
      </ol>
    </Shell>
  );
}
