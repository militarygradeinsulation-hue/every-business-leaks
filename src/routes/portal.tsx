import { createFileRoute } from "@tanstack/react-router";

/**
 * This client-side route is only a safe fallback. The real /portal URL is
 * intercepted in src/server.ts before SSR and requires a server-verified code.
 * Never put protected portal links or the access code into this component.
 */
export const Route = createFileRoute("/portal")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Private Portal | Aetheris Technology" },
      { name: "description", content: "Private Aetheris portal. An access code is required." },
      { property: "og:title", content: "Private Portal | Aetheris Technology" },
      {
        property: "og:description",
        content: "Private Aetheris portal. An access code is required.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: PortfolioPortalFallback,
});

function PortfolioPortalFallback() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#07101d] p-6 text-white">
      <section className="w-full max-w-xl rounded-3xl border border-white/20 bg-[#111d31] p-8 text-center">
        <p className="mb-4 text-xs font-bold uppercase tracking-[.2em] text-[#f17b86]">
          Private portal
        </p>
        <h1 className="text-4xl font-extrabold uppercase tracking-tight">Access code required.</h1>
        <p className="mt-5 text-[#bdcadb]">
          Open the secure portal to enter your code. This page does not display private links
          without server authorization.
        </p>
        <a
          href="/portal"
          className="mt-8 inline-flex min-h-12 items-center justify-center rounded-full bg-[#c44043] px-6 py-3 text-sm font-bold text-white"
        >
          Open Secure Portal
        </a>
        <a href="/" className="mt-7 block text-sm text-[#cbd5e1] underline">
          Back to Business Leaks
        </a>
      </section>
    </main>
  );
}
