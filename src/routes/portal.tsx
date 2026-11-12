import { createFileRoute } from "@tanstack/react-router";
import { AETHERIS_ORIGIN, PORTAL_LINKS } from "@/lib/portalLinks";

export const Route = createFileRoute("/portal")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Portal Login | Aetheris Technology" },
      { name: "description", content: "Open the existing Aetheris owner, team, or client portal securely from the Aetheris website." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: PortfolioPortal,
});

const cards = ["01", "02", "03"];

function PortfolioPortal() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#07101d] text-[#f2f3f7]">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true" style={{ background: "radial-gradient(ellipse at 60% 18%,rgba(224,48,60,.15),transparent 48%),radial-gradient(ellipse at 15% 90%,rgba(34,82,137,.2),transparent 52%)" }} />
      <header className="relative z-10 mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 border-b border-[#ffffff24] px-6 py-7 sm:px-12">
        <a className="text-sm font-black tracking-[.24em] text-[#e0303c] no-underline sm:text-base" href="/">AETHERIS TECHNOLOGY</a>
        <a className="inline-flex min-h-11 items-center rounded-md border border-[#ffffff44] px-4 py-2 text-sm font-semibold text-white no-underline transition-colors hover:border-[#e0303c] hover:text-[#e0303c] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e0303c]" href="/" aria-label="Back to Business Leaks website home">← Back to Business Leaks Home</a>
      </header>
      <section className="relative z-10 mx-auto max-w-7xl px-6 pb-20 pt-16 sm:px-12 sm:pt-24" aria-labelledby="portal-heading">
        <span className="text-xs font-bold uppercase tracking-[.3em] text-[#e0303c]">Connected Aetheris access</span>
        <h1 id="portal-heading" className="mt-5 max-w-4xl text-5xl font-black uppercase leading-[.95] tracking-[-.05em] sm:text-7xl lg:text-8xl">Your portal.<br/><span className="text-[#e0303c]">One login.</span></h1>
        <p className="mt-7 max-w-3xl text-lg leading-relaxed text-[#c3cfde]">Select the account you use. Sign in on Aetheris with your existing credentials. Your portal, projects, tools, and data stay connected to the original backend.</p>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {PORTAL_LINKS.map((link, index) => (
            <article key={link.id} className="group flex min-h-[350px] flex-col rounded-xl border border-[#e0303c3d] bg-[#101c2d]/85 p-7 shadow-[0_22px_60px_rgba(0,0,0,.35)] backdrop-blur-sm transition-transform hover:-translate-y-1 hover:border-[#e0303ca6]">
              <span className="text-xs font-bold uppercase tracking-[.24em] text-[#e0303c]">{cards[index]} / SECURE ACCESS</span>
              <h2 className="mt-8 text-3xl font-black uppercase leading-tight tracking-[-.03em]">{link.title}</h2>
              <p className="mt-3 font-semibold text-[#e0303c]">{link.subtitle}</p>
              <p className="mt-3 text-sm leading-relaxed text-[#c3cfde]">{link.details}</p>
              <a href={link.href} className="mt-auto inline-flex items-center justify-between rounded-md border border-[#e0303caa] bg-[#e0303c] px-5 py-3 text-sm font-bold text-white no-underline transition-colors hover:bg-[#f2505e] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e0303c]" aria-label={link.label}>
                {link.label}<span aria-hidden="true">↗</span>
              </a>
            </article>
          ))}
        </div>
        <p className="mt-8 max-w-5xl border-l-2 border-[#e0303c] pl-5 text-sm leading-relaxed text-[#acbbce]">Security: This portfolio does not collect login details or hold session tokens. All authentication and protected data remain on <a className="font-semibold text-[#e0303c] underline-offset-4 hover:underline" href={AETHERIS_ORIGIN}>aetheris.technology</a>.</p>
      </section>
    </main>
  );
}
