import { homeReportOffers } from "./focused-reports";
import { marketingDocument } from "./pages.server";
import { legacyHomeRedirectScript } from "./legacy-home-anchors";

/** Public red landing release. The original marketing content is retained in
 * /?design=classic; all transactional routes and existing authentication stay unchanged. */
export const redRelease = {
  script: "/red-release/assets/index-CGdD0FSY.js",
  style: "/red-release/assets/index-Bvbyd2W_.css",
} as const;

/** Read-only availability probes; no visitor input, credentials or generation.
 * Only the explicitly approved native engines are callable. */
export async function signalCapability(kind: string): Promise<Response> {
  let ready = false;
  try {
    if (kind === "golden") {
      const base = "https://ihdjpxhcaiaixmqxyqoe.supabase.co/functions/v1/";
      const [intake, scanner] = await Promise.all([
        fetch(base+"company-leak-audit?capability=signal-golden",{redirect:"error",signal:AbortSignal.timeout(5000)}),
        fetch(base+"forensic-scan-all?capability=signal-golden-private",{redirect:"error",signal:AbortSignal.timeout(5000)}),
      ]);
      ready=intake.ok&&scanner.ok&&(await intake.json()).signalGolden===1&&(await scanner.json()).signalGoldenPrivate===1;
    } else if (kind === "mindprint") {
      const result=await fetch("https://mindsteal.lovable.app/api/public/mindprint?action=signal-config",{redirect:"error",signal:AbortSignal.timeout(5000)});
      if(result.ok){const value=await result.json();ready=value.version===1&&value.privateMindCode===true&&value.configured===true;}
    }
  } catch { /* unavailable, fail closed */ }
  return Response.json({ready},{status:kind==="golden"||kind==="mindprint"?200:400,headers:{"Cache-Control":"no-store","X-Robots-Tag":"noindex","Referrer-Policy":"no-referrer"}});
}
export async function redHomeDocument(request: Request): Promise<Response> {
  const capability = new URL(request.url).searchParams.get("signal-capability");
  if(capability!==null)return signalCapability(capability);
  const design = new URL(request.url).searchParams.get("design");
  if (design === "classic" || design === "public") return marketingDocument("/", true);
  const original = await marketingDocument("/").text();
  const head = original.match(/^[\s\S]*?<\/head>/i)?.[0];
  if (!head) return marketingDocument("/");
  // Use the supplied Red artwork for current share cards rather than the
  // legacy copper preview. Keep the classic homepage and its SEO unchanged.
  const previewOrigin = "https://businessforensics.tech";
  const largeImage = previewOrigin + "/red-release/assets/aetheris-red-social.jpg";
  const mobileImage = previewOrigin + "/red-release/assets/aetheris-red-mobile.jpg";
  const redTitle = "Your business is leaking money | Aetheris Technology";
  const redDescription = "We find why and fix it. Start with a free business diagnostic, a focused report, or a published investigation.";
  const redAlt = "Aetheris Technology Red website preview in black, white, and crimson";
  const meta = head
    .replace("</head>", '<meta name="realrank-verification" content="realrank-verify-f2cb5993a1f24514b767"></head>')
    .replace(/<link rel="stylesheet" href="\/forensics\/[^"]+">/g, "")
    .replaceAll("Business Data Leaks Found in 2 Minutes or Less | Aetheris", redTitle)
    .replaceAll("You have a data leak. We find publicly exposed company data that costs you money and leads, and that competitors can use. Most scans take 2 minutes or less.", redDescription)
    .replace(/<title>[^<]*<\/title>/, "<title>" + redTitle + "</title>")
    .replace(/(<meta (?:name|property)="(?:description|og:description|twitter:description)" content=")[^"]*(")/g, "$1" + redDescription + "$2")
    .replace(/(<meta (?:property|name)="(?:og:title|twitter:title)" content=")[^"]*(")/g, "$1" + redTitle + "$2")
    .replace(/https:\/\/businessforensics\.tech\/forensics\/business-forensics\.jpg/g, largeImage)
    .replace(/(<meta (?:property|name)="(?:og:image:alt|twitter:image:alt)" content=")[^"]*(")/g, "$1" + redAlt + "$2")
    .replace('<link rel="icon" href="/forensics/favicon.png"><link rel="apple-touch-icon" href="/forensics/favicon.png">', '<link rel="icon" href="/red-release/assets/aetheris-red-icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/red-release/assets/aetheris-red-icon.png">')
    .replace('<meta property="og:image:alt" content="' + redAlt + '">', '<meta property="og:image:alt" content="' + redAlt + '"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:type" content="image/jpeg"><meta property="og:image" content="' + mobileImage + '"><meta property="og:image:width" content="640"><meta property="og:image:height" content="1282"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:alt" content="Aetheris Red mobile website preview">');
  const fonts = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@500;600;700&amp;family=Hanken+Grotesk:wght@400;500;600;700&amp;family=IBM+Plex+Mono:wght@400;500;600&amp;family=Oxanium:wght@500;600;700;800&amp;family=Share+Tech+Mono&amp;display=swap" rel="stylesheet">';
  // These are public ad account/tag identifiers, never secret credentials.
  // Optional marketing is disabled until the visitor consents and an ID is configured.
  const signalConfig = JSON.stringify({
    checkHandoffs: true,
    googleAdsId: /^AW-\d{5,18}$/.test(process.env["SIGNAL_GOOGLE_ADS_ID"] ?? '') ? process.env["SIGNAL_GOOGLE_ADS_ID"] : null,
    linkedinPartnerId: /^\d{4,18}$/.test(process.env["SIGNAL_LINKEDIN_PARTNER_ID"] ?? '') ? process.env["SIGNAL_LINKEDIN_PARTNER_ID"] : null,
  });
  const page = meta.replace("</head>", legacyHomeRedirectScript + fonts + '<link rel="stylesheet" href="'+redRelease.style+'"><link rel="stylesheet" href="/forensics/signal-capture.css"><link rel="stylesheet" href="/forensics/red-home-offers.css"><script>try{sessionStorage.setItem("aetheris_cta_seen","1")}catch(e){}</script></head>') +
    '<body><div id="root"><main style="padding:2rem;max-width:60rem;margin:auto;color:#f6efe4"><h1>Your business is leaking money.</h1><p>We find why and fix it.</p><p>We investigate marketing, sales, technology and operations to identify where money is lost.</p><p><a href="/scans">Find My Business Leaks</a> · <a href="/reports/stay-dry-roofing.pdf">See a published investigation</a></p>'+homeReportOffers()+'<p><a id="pricing" href="/margin-leak-audit">Audit and pricing</a> · <a id="reports" href="/sample-audit">Sample audit and case files</a> · <a id="command" href="/?design=classic#contact">Request Command access</a> · <a href="/portal">Client portal</a> · <a href="/?design=classic#contact">Request a review</a> · <a href="/?design=classic">Traditional view</a></p><p><a href="/calculator">Calculator</a> · <a href="/owner-score">Owner Score</a> · <a href="/leak-ledger">Leak Ledger</a> · <a href="/security">Security</a> · <a href="/work">Our work</a> · <a href="/learn">Learn</a> · <a href="/industries">Industries</a> · <a href="/podcast">Podcast</a></p><section id="signal-capture"><h2>Unlock your intelligence</h2><a href="https://aetheris.technology/signal-capture/golden">Golden Report appendix</a> · <a href="https://mindsteal.lovable.app/?signal_capture=1#brain-code-registration">Mindprint</a> · <a href="/owner-score">Free diagnostic</a><aside aria-label="Lovable referral offer"><a href="https://lovable.dev/invite/NRXRILN" target="_blank" rel="noopener noreferrer">Claim 10 bonus Lovable credits</a><p>Eligible new Lovable users receive 10 bonus build/chat credits when signing up through this invite. Aetheris may earn referral rewards. Terms and limits apply. <a href="https://docs.lovable.dev/introduction/referral-program" target="_blank" rel="noopener noreferrer">Referral terms</a>.</p></aside></section></main></div><footer id="ae-phyco-badge" aria-label="Directory listing"><a href="https://phyco.org/review/businessforensics.tech?utm_source=badge&amp;utm_medium=referral" target="_blank" rel="noopener noreferrer"><img src="https://phyco.org/badge/businessforensics.tech.svg?t=5aa4ec352ae83918afc023738c5020db6a543df7&amp;style=pill&amp;theme=light" alt="Aetheris Technology is verified on phyco" width="176" height="34" loading="lazy" referrerpolicy="no-referrer"><span hidden>View Aetheris on Phyco</span></a></footer><template id="ae-home-reports-template">'+homeReportOffers()+'</template><script type="module" src="'+redRelease.script+'"></script><script src="/forensics/activity.js" defer></script><script id="ae-signal-config" type="application/json">'+signalConfig+'</script><script src="/forensics/signal-capture.js" defer></script><script src="/forensics/red-home-offers.js" defer></script></body></html>';
  return new Response(page, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=0, must-revalidate" } });
}
