import { sharedBuilds } from "./shared-builds";
import { guides, services, reports, faq, quickFixes, ownerQuestions, trust, guarantees, guaranteeTerms, leaders, hireCompare, builds, siteUpdated, flagship, founding, demo, learnTerms } from "./content";
import { goldenReports } from "@/site/portfolio-enhancements";
import header from "./hero.html?raw";
import { guestMailto, inbox as email } from "./contact";

const root = "https://businessforensics.tech/";
const showUrl = "https://www.youtube.com/@BusinessForensicArchitect";
const linkedin = "https://www.linkedin.com/in/thejosephtoney";
const googleProfile = "https://maps.google.com/?cid=9951649666115871135";
const phone = "+13173762110";
const calendar = "https://cal.com/aetheristechnology/dean-network-meeting";
const external = 'target="_blank" rel="noopener"';
const logo = "/forensics/seal.jpg";
const brand = "Aetheris Technology";
const person = "Joseph Toney";
const asset = (i: number) => `/forensics/industry-${i}.webp`;
const icon = (name: string) =>
  `<svg aria-hidden="true"><use href="#${name}"/></svg>`;
const book = (text = "Book a free 20-minute call") =>
  `<a class="btn" ${external} href="${calendar}">${icon("calendar")}${text}</a>`;
const baseHeader = header
  .slice(0, header.indexOf('<section class="hero">'))
  .replaceAll(/(<a\b[^>]*?href=")#/g, "$1/#")
  .replace('class="skip" href="/#home"', 'class="skip" href="#home"');
const crumbs = (name: string, url: string) => ({
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: root },
    { "@type": "ListItem", position: 2, name, item: url },
  ],
});
const leaderId = (name: string) => root + "#" + name.toLowerCase().replace(/[^a-z]+/g, "-");
const topics = [
  "Business forensics",
  "Business process audit",
  "Revenue leakage",
  "Construction operations",
  "Commercial trade contractors",
  "HVAC contractor operations",
  "Electrical contractor operations",
  "Workflow automation",
  "AI systems for contractors",
  "Sales process audit",
  "Marketing attribution",
  "Software stack audit",
  "Missed call follow-up",
  "Quote follow-up automation",
];
const org = {
  "@type": ["Organization", "ProfessionalService"],
  "@id": root + "#organization",
  name: brand,
  alternateName: ["Aetheris", "Aetheris Business Forensics"],
  url: root,
  logo: { "@type": "ImageObject", url: root + logo.slice(1) },
  image: root + "forensics/business-forensics.jpg",
  slogan: "Every business leaks.",
  email,
  telephone: phone,
  priceRange: "$495 to $75,000+",
  address: { "@type": "PostalAddress", addressLocality: "Noblesville", addressRegion: "IN", addressCountry: "US" },
  areaServed: { "@type": "Country", name: "United States" },
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "sales",
    telephone: phone,
    email,
    url: calendar,
    areaServed: "US",
    availableLanguage: "English",
  },
  founder: { "@id": root + "#founder" },
  employee: leaders.map((l) => ({ "@id": l.name === person ? root + "#founder" : leaderId(l.name) })),
  knowsAbout: topics,
  award: "Lovable Expert Partner 2026",
  hasMap: googleProfile,
  sameAs: [googleProfile, showUrl, linkedin],
  description:
    "Veteran owned business forensics and systems company for commercial trade contractors. Aetheris finds where bids, spend and field work leak. It proves the loss with the company's own records. Then it builds AI and automation fixes with guaranteed targets.",
};
const founder = {
  "@type": "Person",
  "@id": root + "#founder",
  name: person,
  jobTitle: "Chief Executive Officer",
  description:
    "Marine Corps veteran and founder of Aetheris Technology. Built and exited two contracting companies. Has reviewed marketing and lead flow for more than 3,000 businesses and built 300+ systems, with 30+ AI systems in production.",
  worksFor: { "@id": org["@id"] },
  url: root + "#leadership",
  image: root + "forensics/leader-joseph.webp",
  alumniOf: [
    { "@type": "CollegeOrUniversity", name: "Liberty University" },
    { "@type": "CollegeOrUniversity", name: "Anderson University" },
  ],
  knowsAbout: topics,
  sameAs: [linkedin, showUrl],
};
const team = leaders
  .filter((l) => l.name !== person)
  .map((l) => ({
    "@type": "Person",
    "@id": leaderId(l.name),
    name: l.name,
    jobTitle: l.role,
    description: l.bio,
    image: root + l.photo.slice(1),
    worksFor: { "@id": org["@id"] },
    ...("linkedin" in l ? { sameAs: [l.linkedin] } : {}),
  }));
const site = {
  "@type": "WebSite",
  "@id": root + "#website",
  url: root,
  name: brand,
  publisher: { "@id": org["@id"] },
  inLanguage: "en-US",
};
function head(
  title: string,
  description: string,
  graph: unknown[],
  slug = "",
  image = "forensics/business-forensics.jpg",
  alt = "A human profile in copper light, Aetheris Business Forensics",
) {
  const url = root + slug;
  return `<!doctype html>
<html lang="en-US">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title.replaceAll("&", "&amp;")}</title>
<meta name="description" content="${description}">
<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1">
<meta property="og:locale" content="en_US">
<link rel="alternate" type="text/plain" href="${root}llms.txt" title="Aetheris summary for AI assistants">
<meta name="google-site-verification" content="-QIr7x-_nVeV7kX5RAu4Mv8Gr8y3-uLaLOLsjxwAJE8">
<meta name="author" content="Aetheris Technology">
<meta name="theme-color" content="#060607">
<link rel="canonical" href="${url}">
<link rel="icon" href="/forensics/favicon.png"><link rel="apple-touch-icon" href="/forensics/favicon.png">
<meta property="og:type" content="${slug ? "article" : "website"}">
<meta property="og:site_name" content="Aetheris Technology">
<meta property="og:title" content="${title.replaceAll("&", "&amp;")}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${root + image}">
<meta property="og:image:alt" content="${alt}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${title.replaceAll("&", "&amp;")}">
<meta name="twitter:description" content="${description}">
<meta name="twitter:image" content="${root + image}">
<meta name="twitter:image:alt" content="${alt}">
<link rel="stylesheet" href="/forensics/style.css"><link rel="stylesheet" href="/forensics/story.css">
<link rel="stylesheet" href="/forensics/futurist.css">
<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": [org, founder, ...team, site, ...graph] })}</script>
</head>`;
}
const footer = `<a href="#home" class="totop" aria-label="Back to top" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg><span>Top</span></a><footer><div class="wrap"><span>© 2026 Aetheris Technology <img class="footpartner" src="/partner/lovable-expert-partner-2026-badge.webp" width="640" height="146" alt="Lovable Expert Partner 2026" loading="lazy" decoding="async"></span><a href="/#method">Calculator</a><a href="/#reports">Reports</a><a href="/#services">Pricing</a><a href="/#quick-fixes">Quick fixes</a><a href="/work">Our work</a><a href="/learn">Learn</a><a href="/podcast">Be a podcast guest</a><a href="/#questions">FAQ</a><a href="${linkedin}" target="_blank" rel="me noopener">LinkedIn</a><a href="${googleProfile}" target="_blank" rel="noopener">Find us on Google</a><a href="/#home">Home</a></div></footer>
<script type="module" src="/forensics/app.js"></script>
<script src="/forensics/futurist.js" defer></script>
</body></html>`;
const contact = `<section id="contact" class="end scene">
  <div class="connection" aria-hidden="true"><img src="/forensics/contact.webp" loading="lazy" decoding="async" alt="" width="2020" height="748"><i></i></div>
  <div class="wrap reveal">
    <div class="tag">Free call · 20 minutes · no obligation</div>
    <h2>What part of work<br><em>came home with you?</em></h2>
    <p>Maybe it’s the quote you meant to send. Maybe it’s the job you have to do twice tomorrow. Bring that one example. Leave with a first step you can take, even if you never hire us.</p>
    <div class="actions">${book()}<a class="btn outline" href="mailto:${email}?subject=Can%20we%20look%20at%20a%20problem%20in%20my%20business%3F">${icon("mail")}Email Aetheris</a></div>
    <div class="direct"><a href="tel:${phone}">${icon("phone")}(317) 376-2110</a><a href="mailto:${email}">${email}</a></div>
  </div>
</section>`;
const title = "Business Forensics for Commercial Trade Contractors | Aetheris";
const description =
  "Before you buy another tool or hire, talk to us first. We find where HVAC, electrical, mechanical and roofing contractors leak bids, spend and time. Free call.";
const graph = [
  {
    "@type": "WebPage",
    "@id": root + "#page",
    url: root,
    name: title,
    description,
    isPartOf: { "@id": site["@id"] },
    about: { "@id": org["@id"] },
    inLanguage: "en-US",
    primaryImageOfPage: {
      "@type": "ImageObject",
      url: root + "forensics/business-forensics.jpg",
    },
    dateModified: siteUpdated,
    speakable: { "@type": "SpeakableSpecification", cssSelector: [".hero h1", "#questions summary", "#questions details p"] },
    hasPart: [
      { "@id": root + "#questions" },
      ...guides.map((g) => ({ "@id": root + g.slug + "#article" })),
    ],
  },
  {
    "@type": "Service",
    "@id": root + "#services",
    name: "Business forensics and systems implementation",
    provider: { "@id": org["@id"] },
    url: root + "#services",
    serviceType: [
      "Business process analysis",
      "Sales process audit",
      "Marketing attribution analysis",
      "Workflow automation",
    ],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Aetheris services",
      itemListElement: services.map(([name, price, description], i) => ({
        "@type": "Offer",
        url: root + "#services",
        name,
        description: price + ". " + description,
        itemOffered: { "@type": "Service", name, description },
        priceSpecification: {
          "@type": "PriceSpecification",
          priceCurrency: "USD",
          minPrice: [2500, 10000, 25000, 1500][i],
          maxPrice: [7500, 25000, undefined, 5000][i],
        },
      })),
    },
  },
  {
    "@type": "Service",
    "@id": root + "#quick-fixes",
    name: "Fixed-price quick fixes for trade contractors",
    description: "Fixed-price jobs with no contract: scans, reports, analytics, website edits and system builds. Each fix lists a guaranteed target.",
    provider: { "@id": org["@id"] },
    areaServed: "US",
    url: root + "#quick-fixes",
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Aetheris quick fixes",
      itemListElement: quickFixes.flatMap(({ category, items }) =>
        items.map(([name, desc, price, kind, target]) => ({
          "@type": "Offer",
          url: root + "#quick-fixes",
          name,
          category: category + " · " + kind,
          description: desc + " Guarantee: " + target,
          price: Number(price.replace(/[^0-9.]/g, "")),
          priceCurrency: "USD",
          availability: "https://schema.org/InStock",
          itemOffered: { "@type": "Service", name, description: desc },
        })),
      ),
    },
  },
  {
    "@type": "FAQPage",
    "@id": root + "#questions",
    url: root + "#questions",
    mainEntity: faq.map(([name, text]) => ({
      "@type": "Question",
      name,
      acceptedAnswer: { "@type": "Answer", text },
    })),
  },
];
const sampleReports = reports.map((entry) => {
  const source = goldenReports.find((report) => report.area === entry.area);
  if (!source) throw new Error("Missing sample PDF for " + entry.area);
  return {
    ...entry,
    company: source.company,
    href: source.href,
    len: source.pages,
  };
});

const fixMail = (name: string) =>
  `mailto:${email}?subject=${encodeURIComponent("Quick fix: " + name)}&body=${encodeURIComponent("Company:\nWebsite:\nWhat I need:\n")}`;
export const fixFrom =
  "$" +
  Math.min(
    ...quickFixes.flatMap(({ items }) =>
      items.map(([, , price]) => Number(price.replace(/[^0-9.]/g, ""))),
    ),
  ).toLocaleString("en-US");
function ctaButton(
  [label, target]: readonly [string, string],
  items: readonly (readonly [string, string, string, string, string])[],
) {
  if (target.startsWith("/")) return `<a class="btn" href="${target}">${label}</a>`;
  const item = items.find(([name]) => name === target);
  if (!item) throw new Error("Unknown quick fix for CTA: " + target);
  return `<a class="btn" href="${fixMail(item[0])}">${icon("mail")}${label} · ${item[2]}</a>`;
}
const catOrder = ["Trades & operations", "Sales & marketing", "Analytics", "Websites & brands", "AI tools"];
const buildCats = [...new Set(builds.map((b) => b[2]))].sort((a, b) => catOrder.indexOf(a) - catOrder.indexOf(b));
const sortedBuilds = [...builds].sort((a, b) => catOrder.indexOf(a[2]) - catOrder.indexOf(b[2]));
const totalBuilds = builds.length + sharedBuilds.length;
// Builds made for contractors go first, so a trade owner sees his world before anything else.
const contractorLive = new Set(["HVAC Field Pro", "FieldLine AI", "FieldLine", "EmberQuote", "NFPA 25 Quote Pipeline", "Aetheris Jobsite", "Vertex Roofing", "Business X-Ray", "Aetheris Command", "Aetheris Command Dashboard", "AuraInvoice"]);
const tradeWords = /HVAC|roof|contractor|field service|field work|crew|dispatch|jobsite|construct|skilled trades|plumb|electric|estimator|technician|fire protection|fire command|NFPA|deficien|mechanical/i;
export const forContractors = (name: string, what: string, live: boolean) => (live ? contractorLive.has(name) : tradeWords.test(name + " " + what));
const workCard = (name: string, what: string, cat: string, url: string, thumb: string, kind: string, pro = false) =>
  `<a class="workcard glass${pro ? " pro" : ""}" data-cat="${cat}"${pro ? ' data-pro="1"' : ""} data-q="${(name + " " + what + " " + cat + (pro ? " contractor" : "")).toLowerCase().replace(/"/g, "")}" ${external} href="${url}"><img src="${thumb}" width="480" height="300" alt="Screenshot of ${name}" loading="lazy" decoding="async"><span class="workcat">${pro ? '<b class="probadge">For contractors</b> ' : ""}${cat} · ${kind}</span><strong>${name}</strong><span>${what}</span><em>Open live build</em></a>`;
const railOrder = ["Trades & operations", "Sales & marketing", "Analytics", "Websites & brands", "Games & labs", "AI tools"];
const orderedCards = (order: readonly string[]) => {
  const live = sortedBuilds.map(([n, w, c, u, t]) => ({ html: workCard(n, w, c, u, t, "Live app", forContractors(n, w, true)), pro: forContractors(n, w, true) }));
  const shared = [...sharedBuilds]
    .sort((a, b) => order.indexOf(a[2]) - order.indexOf(b[2]))
    .map(([n, w, c, u, t]) => ({ html: workCard(n, w || c, c, u, t, "Obsidian build", forContractors(n, w, false)), pro: forContractors(n, w, false) }));
  const all = [...live, ...shared];
  return [...all.filter((x) => x.pro), ...all.filter((x) => !x.pro)].map((x) => x.html);
};
const contractorCount = [...builds.map((b) => forContractors(b[0], b[1], true)), ...sharedBuilds.map((b) => forContractors(b[0], b[1], false))].filter(Boolean).length;
const railBuilds = orderedCards(railOrder);
const workSection = `<div class="work reveal" id="work">
 <div class="workhead"><div class="tag">See the work first</div><h3>${totalBuilds} builds. The ${contractorCount} made for contractors come first.</h3>
 <p>Field service, dispatch, quoting, fire protection and electrical tools first. Then everything else we build. Use the arrows or swipe. Each card opens the live build in a new tab.</p></div>
 <div class="railwrap">
  <button type="button" class="railbtn prev" aria-label="Scroll builds left" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>
  <div class="workrail" tabindex="0" role="region" aria-label="All builds, scroll sideways">${railBuilds.join("")}</div>
  <button type="button" class="railbtn next" aria-label="Scroll builds right" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>
 </div>
 <a class="link workall" href="/work">Search and filter all ${totalBuilds} builds</a>
</div>`;
const hireSection = `<div class="hirecompare reveal" id="before-you-hire">
 <div class="hirehead"><div class="tag">Before you spend</div><h3>Before you buy another tool or hire another person, talk to us first.</h3>
 <p>Most of this work does not need a new salary, another subscription or an open-ended hourly bill. One fixed price and one deadline. Every fix has a target, and our guarantee covers it.</p></div>
 <div class="hiregrid" role="table" aria-label="Full-time hire, freelance marketplace, another subscription and Aetheris compared">
  <div class="hirerow hirelabels" role="row"><span role="columnheader"></span>${hireCompare.options.map((o) => `<span role="columnheader" class="${o.name === "Aetheris" ? "us" : ""}">${o.name}</span>`).join("")}</div>
  ${hireCompare.rows
    .map(
      (r, i) => `<div class="hirerow" role="row"><span role="rowheader">${r}</span>${hireCompare.options.map((o) => `<span role="cell" data-label="${o.name}" class="${o.name === "Aetheris" ? "us" : ""}">${o.cells[i]}</span>`).join("")}</div>`,
    )
    .join("")}
 </div>
 <div class="hirecta">${book("Talk to us first")}<a class="btn outline" href="${fixMail("Custom contract work")}">${icon("mail")}Scope custom contract work</a></div>
 <p class="fine">Need something not on the list? We scope contract work at a fixed project price, in writing, before we start.</p>
</div>`;
const founderSection = `<section id="founder" class="wrap scene founder">
 <div class="founderwrap glass"><img src="/forensics/leader-joseph.webp" width="1000" height="750" alt="Joseph Toney with his family" loading="lazy" decoding="async">
 <div><div class="tag">Why I built Aetheris</div>
 <h2>I know what it feels like to make payroll on Friday <em>and wonder where the profit went on Monday.</em></h2>
 <p>I ran construction crews and built two contracting companies. I led Marines in Iraq. I studied psychology and marketing, and I build software and AI systems. One question followed me through all of it: where does the money go when everyone works hard?</p>
 <p>Aetheris is my answer. We trace the work through your own records until we find the leak. Then we fix it.</p>
 <p class="foundersig"><strong>Joseph Toney</strong>, founder and CEO · <a href="#leadership">Meet the team</a></p></div></div>
</section>`;
const money = (n: number) => "$" + Math.round(n).toLocaleString("en-US");
const demoTotal = demo.findings.reduce((a, f) => a + f.impact, 0);
const demoSection = `<section id="demo" class="wrap scene demo">
 <div class="opening reveal"><div><div class="tag">Try an investigation · real report</div><h2>Open the files.<br><em>Find the leaks.</em></h2></div>
 <p>These are real findings from the Golden Report we published for ${demo.company}. ${demo.profile}. Open each file to see what the investigation found. <a href="${demo.report}" target="_blank" rel="noopener">Read the full report</a>.</p></div>
 <div class="demogrid">
  <div class="clues">${demo.findings
    .map(
      (f, i) => `<details class="clue glass" data-impact="${f.impact}"><summary><span class="cluefile">File ${i + 1}</span>${f.file}</summary><div class="cluebody"><p class="cluerecord">${f.record}</p><p class="cluefinding"><strong>Finding:</strong> ${f.finding}</p><p class="cluemath">${f.math} = <strong>${f.range}</strong></p></div></details>`,
    )
    .join("")}</div>
  <aside class="demototal glass" aria-live="polite"><div class="tag">Leak found so far</div><output class="demosum" data-total="${demoTotal}">$0</output><div class="demometer"><i></i></div><p class="democount"><span>0</span> of ${demo.findings.length} files opened</p>
   <div class="demoend" hidden><p>Six of 12 leaks add up to at least ${money(demoTotal)} a year. The full report found ${demo.reportTotal}. <strong>What would we find in yours?</strong></p>${book("Book a free call")}<a class="link" href="#audit">See the Margin Leak Audit</a></div>
   <p class="demonote">Low end of each modeled range. Estimates from the published report, not audited losses.</p></aside>
 </div>
</section>`;
const flagshipSection = `<section id="audit" class="wrap scene flagship">
 <div class="flagcard glass">
  <div class="flagmain"><div class="tag">Start here</div><h2>${flagship.name}</h2><p class="flagpromise">${flagship.promise}</p>
   <ul class="flaggets">${flagship.gets.map((g) => `<li>${g}</li>`).join("")}</ul>
   <p class="flagmath">${flagship.math}</p></div>
  <div class="flagside"><div class="flagprice">${flagship.price}<span>${flagship.priceNote}</span></div><div class="flagtime">Delivered in ${flagship.time}</div>
   <p class="flagguarantee"><strong>No leak, no fee.</strong> If the yearly leak we find is less than three times the fee you paid, you get the fee back.</p>
   <table class="gtable"><thead><tr><th>Audit</th><th>Fee</th><th>We must find at least</th></tr></thead><tbody><tr><td>Founding contractor</td><td>${founding.price}</td><td>$3,750 a year</td></tr><tr><td>Standard</td><td>${flagship.price}</td><td>$7,500 a year</td></tr></tbody></table>
   <p class="gtablenote">We count losses we find and prove in your records. Getting that money back depends on the fixes you choose.</p>
   ${book("Start with a free call")}<a class="btn outline" href="/owner-score">Take the free Owner Score first</a></div>
 </div>
 <div class="founding glass" id="founding"><div><div class="tag">Founding contractor program</div><h3>Five companies. <em>Direct access to our founder.</em></h3>
  <p>We are selecting ${founding.spots} commercial contractors to help shape the next generation of business forensics.</p></div>
  <div><ul class="flaggets">${founding.perks.map((p) => `<li>${p}</li>`).join("")}</ul><p class="foundask">${founding.ask}</p>${book("Apply for a founding spot")}</div>
 </div>
</section>`;
const steps = [
  ["Talk to us", "Free · 20 minutes", "Book a call and bring one problem from your week. You leave with a first step, even if you never hire us."],
  ["We find the leak", "The Margin Leak Audit · $2,500", "We trace the problem through your own records. On the first business day, you see money you lose now. In 10 business days, you get the full audit."],
  ["We fix it", "Fixed price · guaranteed target", "We build one fix with your team and measure it. If we miss the target, you get your money back."],
  ["We keep it running", "Only if you want it", "We watch the numbers and adjust the system when work starts to stall again. Stop whenever you want."],
] as const;
const howSection = `<section id="how" class="wrap chapter scene howsvc">
 <div class="opening reveal"><div><div class="tag">How it works</div><h2>Four steps.<br><em>No guesswork.</em></h2></div><p>Start with one problem. Take the plan back to your team, or have us build and test the fix with you.</p></div>
 <div class="servicegrid">
 <div class="core" role="img" aria-label="Four suspended glass layers light up as you open each step.">
 <div class="assembly">${steps.map((_, i) => `<img class="slice s${i}" style="--z:${i - 1.5}" width="1050" height="1312" alt="" loading="lazy" decoding="async" src="/forensics/assembly.webp">`).join("")}<i class="beam"></i></div></div>
 <div class="rates reveal">${steps.map(([name, when, body], i) => `<details name="steps" ${i === 0 ? "open" : ""}><summary><b class="stepnum">${i + 1}</b>${name}<span>${when}</span></summary><p>${body}</p></details>`).join("")}
 <div class="howfoot">${book()}<a class="link" href="#quick-fixes">See fixes and prices</a></div>
 <ul class="proofstrip">${trust.competence.map(([h, p]) => `<li title="${p}"><strong>${h}</strong></li>`).join("")}</ul>
 </div>
 </div>
 <p class="define"><strong>Chaos Theory Forensics:</strong> a small break in one handoff grows into a large loss downstream. We find the first break.</p>
</section>`;
const quickFixSection = `<section id="quick-fixes" class="wrap chapter scene">
 <div class="opening reveal"><div><div class="tag">Quick fixes</div><h2>Already know the leak?<br><em>Fix it now.</em></h2></div>
 <p>Contractors, M&amp;A advisors and operators on <a href="/podcast">our podcast</a> describe the same three problems. If one sounds like your week, pick a fix. Fixed price. No contract. Not sure where the leak is? <a href="#audit">Start with the Margin Leak Audit</a>.</p></div>
 ${workSection}
 ${hireSection}
 <div class="fixgroups">${quickFixes
   .map(
     ({ problem, category, slug, headline, body, tools, fix, cta, items }) => `<div class="fixgroup reveal" id="${slug}"><h3>${category}</h3><p class="fixquote">“${problem}.”</p><p class="fixlead"><strong>${headline}</strong> ${body}</p>
 <div class="fixtools"><span>Shows up in</span>${tools.map((t) => `<i>${t}</i>`).join("")}</div>
 <div class="fixhow glass"><p><strong>How we fix it.</strong> ${fix}</p>${ctaButton(cta, items)}</div>
 <div class="fixrow">${items
       .map(
         ([name, text, price, kind, target]) => `<div class="fixcard glass"><span class="fixkind">${kind}</span><h4>${name}</h4><p>${text}</p><p class="fixtarget"><strong>Guaranteed:</strong> ${target}</p><div class="fixfoot"><span class="fixprice">${price}</span><a class="link" href="${fixMail(name)}">${icon("mail")}Order now</a></div></div>`,
       )
       .join("")}</div></div>`,
   )
   .join("")}</div>
 <p class="fine fixfine">Prices cover our work. We bill software, text message and phone number fees at cost. If you start a larger engagement within 30 days, we credit the full price of your quick fix. Our <a href="#guarantee">results guarantee</a> covers every quick fix target.</p>
 <div class="bigjobs" id="services"><h3>Need more than one fix?</h3><ul>${services.map(([name, price]) => `<li><strong>${name}</strong><span>${price}</span></li>`).join("")}</ul><p class="fine">Scope sets the price. We quote software, API usage and third party fees separately. <a href="#questions">See what an assessment includes</a>.</p></div>
</section>
<aside id="fixnudge" class="glass" hidden aria-labelledby="fixnudge-title">
 <button type="button" class="fixclose" aria-label="Close">×</button>
 <div class="tag">Quick fixes</div>
 <h3 id="fixnudge-title">Not ready for a full investigation?</h3>
 <p>We can fix one small problem now. From ${fixFrom}. Fixed price. No contract.</p>
 <a class="btn" href="#quick-fixes">See quick fixes</a>
</aside>`;

const guaranteeSection = `<section id="guarantee" class="wrap chapter scene">
 <div class="opening reveal"><div><div class="tag">Our guarantee</div><h2>You do not carry<br><em>the risk.</em></h2></div>
 <p>We put our fee behind our work. You see money you are losing on day one. Every promise has a number and a clock, and logs settle every claim. If we miss, you get your money back.</p></div>
 <div class="gtgrid">${guarantees
   .map(
     ({ name, promise, detail, cta }) => `<div class="gtcard glass reveal"><h3>${name}</h3><p class="gtpromise">${promise}</p><p>${detail}</p>${cta ? `<a class="btn" href="${fixMail(cta[1])}">${icon("mail")}${cta[0]}</a>` : ""}</div>`,
   )
   .join("")}</div>
 <div class="gtyourpart"><strong>Your part is short.</strong> Send the records on your checklist within 10 days. Use the system we build. Leave the tracking on for 90 days. That is it. The full terms are below.</div>
 <details class="gtterms"><summary>The fine print, in plain words</summary><div class="gtgroups">${guaranteeTerms.map(([h, items]) => `<div><h4>${h}</h4><ul>${items.map((t) => `<li>${t}</li>`).join("")}</ul></div>`).join("")}</div></details>
</section>`;
const leadershipSection = `<section id="leadership" class="wrap chapter scene">
 <div class="opening reveal"><div><div class="tag">Aetheris leadership</div><h2>We run businesses.<br><em>We raise families.</em></h2></div>
 <p>We know what it costs when work comes home with you. That is why we fix the system, not just the symptom.</p></div>
 <div class="leadgrid">${leaders
   .map(
     (leader) => `<figure class="leader glass reveal"><img src="${leader.photo}" width="1000" height="750" alt="${leader.alt}" loading="lazy" decoding="async"><figcaption><h3>${leader.name}</h3><div class="leadrole">${leader.role}</div><p>${leader.bio}</p>${
       "linkedin" in leader
         ? `<div class="show-links"><a class="guideLink" ${external} href="${leader.linkedin}">${leader.name.split(" ")[0]} on LinkedIn</a></div>`
         : ""
     }${
       "story" in leader
         ? `${leader.story.map((p) => `<p>${p}</p>`).join("")}<p class="leadstatement">Both did their jobs. <em>Where did the work go?</em></p><div class="show-links"><a class="guideLink" ${external} href="${showUrl}">${icon("play")}Watch The ExtraOrdinary Podcast</a><a class="guideLink" href="/podcast">${icon("mail")}Be a guest</a></div>`
         : ""
     }</figcaption></figure>`,
   )
   .join("")}</div>
</section>`;
const homepage =
  head(title, description, graph) +
  header +
  `
${founderSection}
${howSection}
<section id="method" class="wrap split scene">
 <div class="copy reveal">
  <div class="tag">How business forensics works</div>
  <div class="tabs" role="group" aria-label="Choose a business area">${guides.map((g, i) => `<button aria-controls="case-${i}" data-area="${i}" aria-pressed="${i === 0}">${g.area}</button>`).join("")}</div>
  <div id="story" aria-live="polite">${guides.map((g, i) => `<article id="case-${i}" ${i ? "hidden" : ""}><h2>${g.headline}</h2><p>${g.story}</p><p>${g.trace}</p><a href="/${g.slug}" class="guideLink">${icon("book")}${g.link}</a></article>`).join("")}</div>
 </div>
 <div class="float reveal">
  <div class="model glass">
   <div class="result">
    <div class="tag" id="resultTitle">Potential sales per month</div>
    <output aria-live="polite" aria-labelledby="resultTitle">$32,000</output>
    <svg class="scope" viewBox="0 0 280 110" aria-hidden="true"></svg>
    <div id="math">4 × $40,000 × 20%</div>
   </div>
   <div id="inputs"></div>
   <p id="note">This is an example. Change the inputs to estimate your own exposure.</p>
   <noscript><ul class="example-inputs"><li>Bid requests with no reply, per month: 4</li><li>Average contract value: $40,000</li><li>Your win rate on bids: 20%</li></ul><p>Enable JavaScript to adjust the inputs. Each guide below includes a worked example.</p></noscript>
   <div class="calculatorActions"><button id="reset" type="button">Reset example</button></div>
  </div>
 </div>
</section>
${demoSection}
<section class="band scene" id="reports"><div class="wrap chapter">
 <div class="opening reveal"><div><div class="tag">Sample reports</div><h2>See what the<br><em>records reveal.</em></h2></div>
 <p>Open an original business forensics report. Check the evidence behind each recommendation. The financial figures are estimates. Use company records to check them.</p></div>
 <div class="covers">${sampleReports
   .map(
     ({ company, field, href, len, question, summary, alt }, i) => `
  <div class="float reveal"><a class="casefile glass" ${external} href="${href}">
  <div class="photo"><img loading="lazy" decoding="async" width="682" height="682" src="${asset(i)}" alt="${alt}"><span>${field}</span></div>
  <div class="paper"><div class="firm">${company}</div><h3>${question}</h3><p>${summary}</p><strong>${icon("file")}Read report <small>PDF · ${len} pages</small></strong></div>
  </a></div>`,
   )
   .join("")}</div>
</div></section>
${flagshipSection}
${quickFixSection}
${guaranteeSection}
${leadershipSection}
<section id="questions" class="wrap split scene">
 <div><div class="tag">Frequently asked questions</div><h2>Before we talk.</h2>
 <div class="knot" aria-hidden="true"><canvas></canvas></div></div>
 <div class="answers reveal">${faq.map(([q, a], i) => `<details name="questions" ${i === 0 ? "open" : ""}><summary>${q}</summary><p>${a}</p></details>`).join("")}</div>
</section>
<section class="wrap resources"><h2>Guides for your team</h2><div><a class="guideLink" href="/learn">${icon("book")}Glossary: where contractors lose margin</a>${guides.map((g, i) => `<a class="guideLink" href="/${g.slug}">${icon("book")}${g.link}</a>`).join("")}</div></section>
${contact}</main>${footer}`;
const documents = new Map<string, string>([["/", homepage]]);
for (const [i, g] of guides.entries()) {
  const path = g.slug,
    url = root + path,
    headerTitle = g.title + " | Aetheris Technology";
  const article = {
    "@type": "Article",
    "@id": url + "#article",
    url,
    headline: g.title,
    description: g.description,
    mainEntityOfPage: url,
    publisher: { "@id": org["@id"] },
    author: { "@id": root + "#founder" },
    dateModified: siteUpdated,
    about: g.area + " process audit for trade contractors",
    image: root + asset(i).slice(1),
    inLanguage: "en-US",
    isPartOf: { "@id": site["@id"] },
  };
  const trail = crumbs(g.title, url);
  documents.set(
    "/" + path,
    head(
      headerTitle,
      g.description,
      [article, trail],
      path,
      asset(i).slice(1),
      reports[g.media].alt,
    ) +
      baseHeader +
      `
 <article class="guide">
  <div class="wrap split guideHead">
   <div><a class="tag" href="/#method">${g.area} guide</a><h1>${g.title}</h1><p>${g.intro}</p>
   <div class="actions"><a class="btn" href="/#${g.area.toLowerCase()}">Use the calculator</a></div></div>
   <div class="guideArt"><img src="${asset(i)}" alt="${reports[g.media].alt}" width="682" height="682"></div>
  </div>
  <div class="reading">
   <div class="tag">Field notes from Aetheris</div><h2>${g.focus}</h2>
   ${g.steps.map(([h, p]) => `<h3>${h}</h3><p>${p}</p>`).join("")}
   <aside class="example glass"><h3>${g.question}</h3><strong>${g.example}</strong><p>${g.interpretation}</p><a class="guideLink" href="/#${g.area.toLowerCase()}">Try your own numbers</a></aside>
   <h3>One thing to check today</h3><p>${g.takeaway}</p>
   <div class="resources"><h3>Related guides</h3>${guides
     .filter((other) => other !== g)
     .map(
       (other) =>
         `<a class="guideLink" href="/${other.slug}">${icon("book")}${other.title}</a>`,
     )
     .join("")}</div>
  </div>
 </article>${contact}</main>${footer}`,
  );
}

const podcastUrl = root + "podcast";
const podcastTitle = "Be a Guest on The ExtraOrdinary Podcast | Aetheris";
const podcastDescription =
  "Share the moment you knew something had to change. Apply to be a guest on The ExtraOrdinary Podcast with Joseph Toney.";
const podcastGraph = [
  {
    "@type": "WebPage",
    "@id": podcastUrl + "#page",
    url: podcastUrl,
    name: podcastTitle,
    description: podcastDescription,
    isPartOf: { "@id": site["@id"] },
    about: { "@id": podcastUrl + "#podcast" },
    inLanguage: "en-US",
  },
  {
    "@type": "PodcastSeries",
    "@id": podcastUrl + "#podcast",
    name: "The ExtraOrdinary Podcast",
    url: podcastUrl + "#podcast",
    sameAs: showUrl,
    author: { "@id": founder["@id"] },
    publisher: { "@id": org["@id"] },
    description: "Joseph Toney talks with guests about decisions that changed their lives and what others can learn from them.",
  },
  crumbs("Podcast", podcastUrl),
];
documents.set(
  "/podcast",
  head(podcastTitle, podcastDescription, podcastGraph, "podcast", "forensics/extraordinary-podcast.webp", "The ExtraOrdinary Podcast logo") +
    baseHeader +
    `
<section class="scene" id="podcast" aria-labelledby="guest-heading">
  <div class="wrap split">
    <div class="copy reveal">
      <img class="podlogo" src="/forensics/extraordinary-podcast.webp" width="900" height="899" alt="The ExtraOrdinary Podcast logo: three hosts with the words Alignment. Decisions. Execution. Lead from the front." loading="eager" decoding="async">
      <div class="tag">The ExtraOrdinary Podcast</div>
      <h1 id="guest-heading">Be a guest on<br><em>the podcast.</em></h1>
      <p>Think of the moment you knew something had to change. What happened? What do you wish someone had told you that day?</p>
      <p>Share your story with Joseph Toney. Someone listening may face that same choice today.</p>
      <a class="guideLink" ${external} href="${showUrl}">${icon("play")}Watch episodes on YouTube</a>
      <div class="voice" aria-hidden="true"><span><svg viewBox="0 0 24 24"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v5m-4 0h8"/></svg></span><canvas></canvas></div>
    </div>
    <div class="reveal guest-panel">
      <form class="guest-form glass" method="post" action="/podcast-guest" aria-labelledby="guest-heading" id="guest-form">
        <div class="guest-fields">
          <label>Your name<input name="name" type="text" autocomplete="name" maxlength="90" required></label>
          <label>Email address<input name="email" type="email" autocomplete="email" inputmode="email" spellcheck="false" maxlength="254" required></label>
          <label class="guest-story">What would you like to share?<textarea name="story" rows="4" maxlength="1500" placeholder="A few sentences about your story and what listeners could learn." required></textarea></label>
          <label hidden aria-hidden="true">Leave this field empty<input name="fax" tabindex="-1" autocomplete="off"></label>
          <button type="submit" class="btn">${icon("mail")}<span>Send my story</span></button>
        </div>
        <p class="guest-status" role="status" tabindex="-1" aria-live="polite"></p>
        <p class="guest-privacy">We use your name and email only to reply about your story. We do not add you to a mailing list or share your details.</p>
        <p class="guest-direct">Prefer email? <a href="${guestMailto}">Email the podcast team</a></p>
      </form>
    </div>
  </div>
</section>
${contact}</main>${footer}`,
);

const scoreUrl = root + "owner-score";
const scoreTitle = "Owner Dependency Score for Contractors | Aetheris";
const scoreDescription =
  "Ten questions, two minutes. Find out if your contracting company could run for three months without you, and what your time in the business costs.";
documents.set(
  "/owner-score",
  head(scoreTitle, scoreDescription, [
    {
      "@type": "WebPage",
      "@id": scoreUrl + "#page",
      url: scoreUrl,
      name: scoreTitle,
      description: scoreDescription,
      isPartOf: { "@id": site["@id"] },
      inLanguage: "en-US",
    },
    {
      "@type": "WebApplication",
      "@id": scoreUrl + "#tool",
      name: "Owner Dependency Score",
      url: scoreUrl,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: 0, priceCurrency: "USD" },
      provider: { "@id": org["@id"] },
      description: scoreDescription,
    },
    crumbs("Owner Score", scoreUrl),
  ], "owner-score") +
    baseHeader +
    `
<section class="wrap scene owner-score">
 <div class="opening"><div><div class="tag">Owner Dependency Score · 2 minutes</div>
 <h1>Could your company run<br><em>three months without you?</em></h1></div>
 <p>Buyers, lenders and partners ask this first. Answer ten questions. You get a score, the problem that costs you most and the first fix to make. We do not see your answers unless you choose to book a call.</p></div>
 <form id="owner-form" class="glass" novalidate>
  <ol class="oq">${ownerQuestions
    .map(
      ([q, area], i) => `<li data-area="${area}"><fieldset><legend>${q}</legend><div class="oqopts">${["No", "Partly", "Yes"]
        .map(
          (label, v) => `<label><input type="radio" name="q${i}" value="${v}" required><span>${label}</span></label>`,
        )
        .join("")}</div></fieldset></li>`,
    )
    .join("")}</ol>
  <div class="oqcost">
   <label>Hours per week you spend on work someone else could do<input type="number" name="hours" min="0" max="100" step="1" value="20" inputmode="numeric"></label>
   <label>What one hour of your time is worth ($)<input type="number" name="rate" min="0" max="2000" step="5" value="150" inputmode="numeric"></label>
  </div>
  <button type="submit" class="btn">${icon("focus")}Show my score</button>
  <noscript><p>Enable JavaScript to see your score. Or book a free call and we walk through it with you.</p></noscript>
 </form>
 <div id="owner-result" class="glass" hidden aria-live="polite" tabindex="-1">
  <div class="tag">Your Owner Dependency Score</div>
  <div class="scoreline"><output id="owner-score-value">0</output><span class="of">/ 100</span></div>
  <h2 id="owner-band"></h2>
  <p id="owner-band-text"></p>
  <p id="owner-cost"></p>
  <div id="owner-fix"></div>
  <div class="actions">${book()}<a class="btn outline" href="/#audit">See the Margin Leak Audit</a></div>
  <p class="fine">The time cost is your hours multiplied by your rate over 52 weeks. It values your time. It is not a forecast of savings.</p>
 </div>
</section>
${contact}</main>
<script type="application/json" id="owner-fixes">${JSON.stringify(
      Object.fromEntries(
        quickFixes.map(({ slug, problem, headline, items }) => [
          slug,
          { problem, headline, fix: items[0][0], price: items[0][2] },
        ]),
      ),
    )}</script>
<script type="module" src="/forensics/owner-score.js"></script>${footer}`,
);

const workUrl = root + "work";
const workTitle = `Our Work: ${totalBuilds} Live Builds | Aetheris`;
const workDescription = `Open any of ${totalBuilds} working tools, dashboards and sites built by Aetheris: field service, quoting, CRM, analytics, AI tools and more.`;
const allCats = [...catOrder.slice(0, 4), "Games & labs", "AI tools"];
documents.set(
  "/work",
  head(workTitle, workDescription, [
    {
      "@type": "WebPage",
      "@id": workUrl + "#page",
      url: workUrl,
      name: workTitle,
      description: workDescription,
      isPartOf: { "@id": site["@id"] },
      inLanguage: "en-US",
      mainEntity: { "@id": workUrl + "#builds" },
    },
    {
      "@type": "ItemList",
      "@id": workUrl + "#builds",
      name: "Aetheris builds",
      numberOfItems: totalBuilds,
      itemListElement: [...sortedBuilds, ...sharedBuilds].map(([name, what, cat, url], i) => ({
        "@type": "ListItem",
        position: i + 1,
        item: {
          "@type": "SoftwareApplication",
          name,
          url,
          applicationCategory: cat,
          operatingSystem: "Web",
          ...(what ? { description: what } : {}),
          creator: { "@id": org["@id"] },
        },
      })),
    },
    crumbs("Our work", workUrl),
  ], "work") +
    baseHeader +
    `
<section class="wrap scene workpage" id="work-all">
 <div class="opening"><div><div class="tag">Our work</div><h1>${totalBuilds} builds.<br><em>Open any of them.</em></h1></div>
 <p>Field service tools, quoting pipelines, CRMs, dashboards, AI tools and sites. Every card opens a live build in a new tab.</p></div>
 <div class="worktools"><label class="worksearch"><span class="sr">Search builds</span><input type="search" placeholder="Search: roofing, quote, CRM, HVAC…" autocomplete="off"></label><span class="workcount" aria-live="polite">${totalBuilds} builds</span></div>
 <div class="workfilters" role="group" aria-label="Filter builds"><button type="button" class="on" data-cat="all">All</button><button type="button" data-cat="contractors">For contractors</button>${allCats.map((c) => `<button type="button" data-cat="${c}">${c}</button>`).join("")}</div>
 <div class="workgrid">${orderedCards(allCats).join("")}</div>
 <div class="workpager" role="navigation" aria-label="Build pages" hidden><button type="button" class="btn outline" data-step="-1">← Previous</button><span class="workpageof" aria-live="polite"></span><button type="button" class="btn outline" data-step="1">Next →</button></div>
 <p class="worknone" hidden>No builds match. Try another word, or <a href="${calendar}" ${external}>tell us what you need</a>.</p>
 <div class="actions">${book()}<a class="btn outline" href="/#quick-fixes">See quick fixes</a></div>
</section>
${contact}</main>${footer}`,
);

// The marketing pages are complete HTML documents. Keep the portal and all
// application routes on the existing React shell, without sharing global CSS.
// Answer pages for AI search: one question per page, answer first, measurable, cited author.
const learnUrl = root + "learn";
const learnSet = { "@type": "DefinedTermSet", "@id": learnUrl + "#terms", name: "Aetheris business forensics glossary", url: learnUrl };
for (const t of learnTerms) {
  const url = root + "learn/" + t.slug;
  const graph = [
    { "@type": "DefinedTerm", "@id": url + "#term", name: t.term, description: t.answer, url, inDefinedTermSet: { "@id": learnSet["@id"] } },
    {
      "@type": "Article",
      "@id": url + "#article",
      url,
      headline: t.question,
      description: t.answer,
      about: { "@id": url + "#term" },
      author: { "@id": root + "#founder" },
      publisher: { "@id": org["@id"] },
      dateModified: siteUpdated,
      inLanguage: "en-US",
      isPartOf: { "@id": site["@id"] },
    },
    {
      "@type": "FAQPage",
      "@id": url + "#faq",
      mainEntity: [
        [t.question, t.answer],
        ["How do you measure " + t.term.toLowerCase() + "?", t.measure],
        ["How do you fix " + t.term.toLowerCase() + "?", "Start with " + t.fix[0] + ". Aetheris traces the problem in your own records, puts a dollar figure on it and builds the fix with your team."],
      ].map(([name, text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } })),
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: root },
        { "@type": "ListItem", position: 2, name: "Learn", item: learnUrl },
        { "@type": "ListItem", position: 3, name: t.term, item: url },
      ],
    },
  ];
  const related = learnTerms.filter((o) => o.slug !== t.slug);
  documents.set(
    "/learn/" + t.slug,
    head(t.question + " | Aetheris", t.answer, graph, "learn/" + t.slug) +
      baseHeader +
      `
<article class="wrap learn scene">
 <div class="crumbs" role="navigation" aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/learn">Learn</a> / <span>${t.term}</span></div>
 <div class="tag">Business forensics glossary</div>
 <h1>${t.question}</h1>
 <p class="learnanswer">${t.answer}</p>
 <p class="learnby">By <a href="/#leadership">Joseph Toney</a>, founder of Aetheris. Updated ${siteUpdated}.</p>
 <div class="learngrid">
  <section class="glass"><h2>Signs you have it</h2><ul>${t.signs.map((x) => `<li>${x}</li>`).join("")}</ul></section>
  <section class="glass"><h2>How to measure it</h2><p>${t.measure}</p></section>
  <section class="glass"><h2>Example</h2><p>${t.example}</p><p class="learnnote">${t.source ? `<a href="${t.source}" target="_blank" rel="noopener">Read the full report</a> · ` : "Run the same math on your own records. · "}<a href="/#demo">Open the investigation</a></p></section>
  <section class="glass"><h2>How to fix it</h2><p>Start with <a href="${t.fix[1]}">${t.fix[0]}</a>. We trace the problem in your own records, put a dollar figure on it and build the fix with your team.</p>${book()}</section>
 </div>
 <aside class="learnmore"><h2>Related questions</h2><ul>${related.map((o) => `<li><a href="/learn/${o.slug}">${o.question}</a></li>`).join("")}</ul></aside>
</article>
${contact}</main>${footer}`,
  );
}
documents.set(
  "/learn",
  head("Business forensics glossary for contractors | Aetheris", "Plain answers to the questions contractors ask about lost margin: business forensics, revenue leakage, unbilled change orders, subscription tax, owner bottleneck and bid response time.", [
    { ...learnSet, hasDefinedTerm: learnTerms.map((t) => ({ "@id": root + "learn/" + t.slug + "#term" })) },
    { "@type": "CollectionPage", "@id": learnUrl + "#page", url: learnUrl, name: "Business forensics glossary", isPartOf: { "@id": site["@id"] }, inLanguage: "en-US", dateModified: siteUpdated },
    crumbs("Learn", learnUrl),
  ], "learn") +
    baseHeader +
    `
<section class="wrap learn scene">
 <div class="tag">Learn</div><h1>Where contractors lose margin, <em>in plain words.</em></h1>
 <p class="learnanswer">Each page answers one question, shows how to measure it with your own records and links to the fix.</p>
 <div class="learnlist">${learnTerms.map((t) => `<a class="glass" href="/learn/${t.slug}"><strong>${t.question}</strong><span>${t.answer}</span></a>`).join("")}</div>
</section>
${contact}</main>${footer}`,
);
export function marketingDocument(path: string): Response {
  const html = documents.get(path);
  if (!html) return new Response("Not found", { status: 404 });
  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=0, must-revalidate",
    },
  });
}
