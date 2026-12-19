import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowUpRight, ExternalLink } from "lucide-react";
import { MINDPRINT_PORTFOLIO_EXAMPLES } from "@/site/mindprint-portfolio-data";

/**
 * Each page embeds the real published, read-only /shared-intel/:token route.
 * The frame does not render a snippet, substitute a sample profile, query
 * the owner's private vault directly, or run any new scans.
 *
 * The original full-window link remains prominent in case a browser denies
 * third-party framing. Authorization remains on the Mindprint server.
 */
export const Route = createFileRoute("/mindprint/$slug")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Original Mindprint Intel Report | Aetheris Technology" },
      {
        name: "description",
        content:
          "Open an existing full Mindprint Intel Report with its source evidence and report sections.",
      },
      { property: "og:title", content: "Original Mindprint Intel Report | Aetheris Technology" },
      {
        property: "og:description",
        content:
          "Open an existing full Mindprint Intel Report with its source evidence and report sections.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow, noarchive" },
      { name: "referrer", content: "no-referrer" },
    ],
  }),
  component: OriginalMindprint,
});

function OriginalMindprint() {
  const { slug } = Route.useParams();
  const person = MINDPRINT_PORTFOLIO_EXAMPLES.find((item) => item.slug === slug);

  if (!person) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-5 bg-[#060b15] px-6 text-center text-white">
        <h1 className="text-3xl font-bold">Mindprint not found</h1>
        <p className="text-white/70">Check the link or browse our sample reports.</p>
        <Link
          reloadDocument
          to="/"
          hash="reports"
          className="rounded-md border border-[#e6bd68] px-5 py-3 font-bold text-[#e6bd68]"
        >
          Sample reports
        </Link>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen flex-col bg-[#060b15] text-white">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#c0935159] bg-[#0c1320] px-4 py-4 sm:px-8">
        <div className="min-w-0">
          <p className="font-mono text-[10px] font-bold uppercase tracking-[.2em] text-[#e6bd68]">
            AETHERIS TECHNOLOGY / MINDPRINT
          </p>
          <h1 className="mt-1 text-2xl font-bold leading-tight tracking-tight sm:text-3xl">
            {person.name} <span className="font-normal text-white/50">/ Complete Intel Report</span>
          </h1>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            reloadDocument
            to="/"
            hash="reports"
            className="inline-flex min-h-11 items-center gap-2 rounded-md border border-white/30 px-4 py-2 text-sm font-semibold text-white hover:border-[#e6bd68] hover:text-[#e6bd68]"
          >
            <ArrowLeft size={16} aria-hidden="true" /> Sample reports
          </Link>
          <a
            href={person.liveHref}
            target="_blank"
            rel="noopener noreferrer"
            referrerPolicy="no-referrer"
            className="inline-flex min-h-11 items-center gap-2 rounded-md border border-[#ffc78d] bg-[#f26a31] px-5 py-2 text-sm font-bold text-[#08111f] hover:bg-[#ff985f]"
          >
            Open the full original <ArrowUpRight size={17} aria-hidden="true" />
          </a>
        </div>
      </header>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ffffff1c] px-4 py-2 text-xs text-white/70 sm:px-8">
        <span>
          Live, read-only Mindprint / Original saved intelligence report / No scan required
        </span>
        <a
          href={person.href}
          target="_blank"
          rel="noopener noreferrer"
          referrerPolicy="no-referrer"
          className="inline-flex items-center gap-1 font-semibold text-[#e6bd68] hover:text-white"
        >
          Original shared link <ExternalLink size={13} aria-hidden="true" />
        </a>
      </div>
      <section
        className="relative flex-1"
        aria-label={person.name + " original complete Mindprint Intel Report"}
      >
        <iframe
          title={
            person.name + " original full Mindprint Intel Report, with Quick, Full and Intel views"
          }
          src={person.liveHref}
          referrerPolicy="no-referrer"
          loading="eager"
          className="block h-[max(760px,calc(100dvh-165px))] min-h-[760px] w-full border-0 bg-black"
        />
      </section>
      <footer className="border-t border-[#c0935140] bg-[#0c1320] px-4 py-5 text-center text-xs leading-relaxed text-white/65">
        This is the live saved Mindprint, not a summary or sample. If your browser blocks embedded
        reports,{" "}
        <a
          href={person.liveHref}
          target="_blank"
          rel="noopener noreferrer"
          referrerPolicy="no-referrer"
          className="font-semibold text-[#e6bd68] underline underline-offset-4"
        >
          open the complete report directly
        </a>
        .
      </footer>
    </main>
  );
}
