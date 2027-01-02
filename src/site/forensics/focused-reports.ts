// Existing catalog prices. These are requests, not automatic checkout or delivery.
export const focusedReports = [
  { name:"Full Website Report", image:"website", price:"$59", outcome:"Find the leaks costing you leads.", detail:"Expose SEO, speed, content and conversion gaps. Get a prioritized fix list before spending more on traffic.", cta:"Find my website leaks" },
  { name:"Digital Snapshot", image:"digital", price:"$149", outcome:"See what is limiting online growth.", detail:"Find gaps across your website, search visibility, social, reviews and advertising before spending more on growth.", cta:"Find my growth gaps" },
  { name:"Strategy Blueprint", image:"strategy", price:"$349", outcome:"Know exactly what to fix first.", detail:"Get a 90-day growth roadmap for the right channels, offers, KPIs and weekly priorities instead of guessing what comes next.", cta:"Get my action plan" },
] as const;
export function focusedReportCards(home = false) {
  return '<div class="ae-scan-grid ae-report-grid">'+focusedReports.map(report=>
    '<article class="ae-scan-card ae-report-card"><div class="ae-report-art"><img src="/forensics/report-cards/'+report.image+'.svg" width="640" height="360" alt="" aria-hidden="true" loading="lazy" decoding="async"></div><div class="ae-report-content"><div class="ae-report-meta"><span>'+report.name+'</span><strong>'+report.price+'</strong></div><h3>'+report.outcome+'</h3><p>'+report.detail+'</p><a class="ae-home-primary" '+(home?'href="/scans?report='+encodeURIComponent(report.name)+'#first-look"':'href="#first-look" data-ae-report="'+report.name+'"')+'>'+report.cta+' <span class="ae-report-arrow" aria-hidden="true">→</span></a></div></article>'
  ).join('')+'</div>';
}
export function homeReportOffers(){
  return '<section id="ae-home-reports" class="ae-home-report-offers" aria-labelledby="ae-home-reports-title"><div class="ae-home-report-inner"><div class="ae-report-heading"><div><p class="ae-report-eyebrow">START WITH A FOCUSED REPORT</p><h2 id="ae-home-reports-title">Find the leaks. <span>Know what to do next.</span></h2><p>Three clear starting points. Get the insight you need before committing to a larger engagement.</p></div><a class="ae-home-secondary" href="/owner-score">Start with a free self-check →</a></div>'+focusedReportCards(true)+'<p class="ae-report-disclosure">Artwork previews are illustrative. One-time listed prices. No account required. We confirm scope, availability and pricing by email before payment.</p></div></section>';
}
