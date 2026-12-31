import { marketingDocument } from "./pages.server";

/** Public red landing release. The original marketing content is retained in
 * /?design=classic; all transactional routes and existing authentication stay unchanged. */
export const redRelease = {
  script: "/red-release/assets/index-B1sOUCWk.js",
  style: "/red-release/assets/index-DNmOlI8n.css",
} as const;

export async function redHomeDocument(request: Request): Promise<Response> {
  const design = new URL(request.url).searchParams.get("design");
  if (design === "classic" || design === "public") return marketingDocument("/");
  const original = await marketingDocument("/").text();
  const head = original.match(/^[\s\S]*?<\/head>/i)?.[0];
  if (!head) return marketingDocument("/");
  const meta = head.replace(/<link rel="stylesheet" href="\/forensics\/[^"]+">/g, "");
  const fonts = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@500;600;700&amp;family=Hanken+Grotesk:wght@400;500;600;700&amp;family=IBM+Plex+Mono:wght@400;500;600&amp;family=Oxanium:wght@500;600;700;800&amp;family=Share+Tech+Mono&amp;display=swap" rel="stylesheet">';
  const page = meta.replace("</head>", fonts + '<link rel="stylesheet" href="'+redRelease.style+'"></head>') +
    '<body><div id="root"><main style="padding:2rem;max-width:60rem;margin:auto;color:#f6efe4"><h1>See what your systems hide.</h1><p>Aetheris Technology | Business Forensics &amp; System Intelligence</p><p>We find publicly exposed company data, lead loss, financial risk and broken operational handoffs. Our forensic analysis prioritizes evidence and verifiable findings.</p><p><a href="/?design=classic#speed">Free website leak scan</a> · <a href="/margin-leak-audit">Audit and pricing</a> · <a href="/sample-audit">Sample audit</a> · <a href="/portal">Client portal</a> · <a href="/?design=classic#contact">Request a review</a> · <a href="/?design=classic">Traditional view</a></p><p><a href="/calculator">Calculator</a> · <a href="/owner-score">Owner Score</a> · <a href="/leak-ledger">Leak Ledger</a> · <a href="/security">Security</a> · <a href="/work">Our work</a> · <a href="/learn">Learn</a> · <a href="/industries">Industries</a> · <a href="/podcast">Podcast</a></p></main></div><script type="module" src="'+redRelease.script+'"></script><script src="/forensics/activity.js" defer></script></body></html>';
  return new Response(page, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=0, must-revalidate" } });
}
