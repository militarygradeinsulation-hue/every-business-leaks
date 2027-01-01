/** Public scan storefront. Existing prices are quoted; no payment is collected here. */
export function redScansDocument(): Response {
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Business Leak Scans | Aetheris Technology</title>
<meta name="description" content="Check your business for free or request a focused website, competitor or business diagnostic from Aetheris Technology.">
<link rel="canonical" href="https://businessforensics.tech/scans">
<link rel="icon" href="/red-release/assets/aetheris-red-icon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@500;600;700&amp;family=Hanken+Grotesk:wght@400;500;600;700&amp;family=IBM+Plex+Mono:wght@400;500;600&amp;family=Oxanium:wght@500;600;700;800&amp;display=swap" rel="stylesheet">
<link rel="stylesheet" href="/forensics/red-home-offers.css">
</head><body class="ae-scans" id="ae-scan-page">
<header class="ae-scans-header"><a class="ae-scans-logo" href="/"><img src="/red-release/assets/aetheris-red-icon.svg" alt=""><span>AETHERIS TECHNOLOGY</span></a><nav aria-label="Main navigation"><a href="/">Home</a><a href="/sample-audit">Evidence</a><a href="/margin-leak-audit">Investigations</a><a href="/portal">Client Portal</a></nav></header>
<aside class="ae-scan-banner" id="ae-scan-offer" aria-label="Limited website report offer" hidden></aside>
<main class="ae-scans-main">
<h1>Find where your business <span>loses money.</span></h1>
<p class="ae-scans-intro">Start with one problem. See what needs attention and decide what to fix next. No four-figure commitment required.</p>
<section class="ae-scans-free" aria-label="Free diagnostic"><div><h2>Free business check</h2><p>Find areas of operational friction with a short self-assessment.</p></div><a class="ae-home-primary" href="/owner-score">Start free check →</a></section>
<section class="ae-scans-grid" aria-label="Request a paid diagnostic">
<article class="ae-scans-card"><h2>Full Website Report</h2><div class="ae-scans-price">$59</div><p>Website gaps, public evidence and a prioritized list of fixes. A website report is not a verified financial audit.</p><button type="button" class="ae-home-primary" data-ae-offer="website">Request website report</button></article>
<article class="ae-scans-card"><h2>Digital Snapshot</h2><div class="ae-scans-price">$149</div><p>Review your digital visibility, content and conversion friction. Get a focused list of improvements.</p><button type="button" class="ae-home-primary" data-ae-offer="snapshot">Request digital snapshot</button></article>
<article class="ae-scans-card"><h2>Competitor Landing Page Analysis</h2><div class="ae-scans-price">$149</div><p>Compare public competitor pages with yours. Identify differences in positioning, conversion and messaging.</p><button type="button" class="ae-home-primary" data-ae-offer="competitor">Request competitor analysis</button></article>
<article class="ae-scans-card"><h2>Focused Business Diagnostic</h2><div class="ae-scans-price">$199</div><p>Human review of one business problem and a written findings brief. We confirm scope and timing before work.</p><button type="button" class="ae-home-primary" data-ae-offer="pilot">Request a focused diagnostic</button></article>
</section>
<p class="ae-scans-note">One-time service prices in USD. Submit a request first. We confirm scope, delivery, applicable tax and payment before charging you. No payment is collected on this page. Public website findings are distinct from confirmed financial losses.</p>
<noscript><p>To request a service, email <a href="mailto:aetheris.technology@outlook.com">Aetheris Technology</a> with the service name and your website.</p></noscript>
<div class="ae-scans-free"><div><h2>Need a deeper investigation?</h2><p>Review a sample case or discuss an operator-led audit.</p></div><a class="ae-sales-proof" href="/sample-audit">View sample investigation</a><a class="ae-home-primary" href="/margin-leak-audit">Explore full investigations →</a></div>
</main><footer class="ae-scans-footer">Aetheris Technology · <a href="/security">Data security</a> · <a href="mailto:aetheris.technology@outlook.com">Contact</a></footer>
<script src="/forensics/red-home-offers.js" defer></script>
</body></html>`;
  return new Response(html, {headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"public, max-age=0, must-revalidate"}});
}
