import { sharedBuilds } from "./shared-builds";
import { guides, services, reports, faq, quickFixes, ownerQuestions, trust, guarantees, guaranteeTerms, leaders, hireCompare, builds, siteUpdated, flagship, founding, learnTerms, industries, promise, system, leakFixes, leakWatch, ledgerColumns, compare, fixDetails } from "./content";
import { demo } from "./content";
import { investigation, sampleSheet, caseIntro } from "./investigation";
import { subjects, fit } from "./inquiry";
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
    "Veteran owned business forensics and systems company for commercial trade contractors. Aetheris finds where bids, spend and field work leak. It estimates losses using the company's own records. Then it builds AI and automation fixes with guaranteed targets.",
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
  const escapeAttr = (value: string) => value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  return `<!doctype html>
<html lang="en-US">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title.replaceAll("&", "&amp;")}</title>
<meta name="description" content="${escapeAttr(description)}">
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
<meta property="og:title" content="${escapeAttr(title)}">
<meta property="og:description" content="${escapeAttr(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${root + image}">
<meta property="og:image:alt" content="${escapeAttr(alt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${escapeAttr(title)}">
<meta name="twitter:description" content="${escapeAttr(description)}">
<meta name="twitter:image" content="${root + image}">
<meta name="twitter:image:alt" content="${escapeAttr(alt)}">
<link rel="stylesheet" href="/forensics/style.css"><link rel="stylesheet" href="/forensics/story.css">
<link rel="stylesheet" href="/forensics/futurist.css">
<link rel="stylesheet" href="/forensics/contractors.css">
<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": [org, founder, ...team, site, ...graph] })}</script>
</head>`;
}
const footer = `<a href="#home" class="totop" aria-label="Back to top" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg><span>Top</span></a><footer><div class="wrap"><span>© 2026 Aetheris Technology <img class="footpartner" src="/partner/lovable-expert-partner-2026-badge.webp" width="640" height="146" alt="Lovable Expert Partner 2026" loading="lazy" decoding="async"></span><a href="/calculator">Calculator</a><a href="/sample-audit">Sample audit</a><a href="/margin-leak-audit">Audit &amp; pricing</a><a href="/#guarantee">Guarantee</a><a href="/owner-score">Owner Score</a><a href="/fixes">Leak Fixes</a><a href="/leak-watch">Leak Watch</a><a href="/leak-ledger">Leak Ledger</a><a href="/security">Data security</a><a href="/work">Our work</a><a href="/learn">Learn</a><a href="/industries">Industries</a><a href="/podcast">Be a podcast guest</a><a href="/#questions">FAQ</a><a href="${linkedin}" target="_blank" rel="me noopener">LinkedIn</a><a href="${googleProfile}" target="_blank" rel="noopener">Find us on Google</a><a href="/#home">Home</a></div></footer>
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
  "Trace missed bids, unbilled changes and wasted costs with Aetheris. Try a sample contractor investigation or book a free call about your business.";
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
      { "@id": root + "#investigation" },
      { "@id": root + "#reports" },
      ...guides.map((g) => ({ "@id": root + g.slug + "#article" })),
    ],
  },
  {
    "@type": "Service",
    "@id": root + "#audit",
    url: root + "#audit",
    name: flagship.name,
    provider: { "@id": org["@id"] },
    description: flagship.promise + " " + flagship.guarantee,
    offers: [
      { "@type": "Offer", name: "Standard audit", url: root + "#audit", price: 2500, priceCurrency: "USD" },
      { "@type": "Offer", name: "Founding contractor audit", url: root + "#founding", price: 1250, priceCurrency: "USD", description: founding.ask },
    ],
  },
  {
    "@type": "WebApplication", "@id": root + "#investigation",
    url: root + "#investigation", name: "Interactive contractor investigation",
    description: caseIntro + " Compare six sets of records and check each calculation.",
    applicationCategory: "BusinessApplication", operatingSystem: "Any", isAccessibleForFree: true,
  },
  {
    "@type": "DigitalDocument", "@id": root + "#reports",
    name: "Sample Margin Leak Audit", description: caseIntro, encodingFormat: "application/pdf",
    url: root + "forensics/sample-audit.pdf",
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
    url: root + "fixes#quick-fixes",
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Aetheris quick fixes",
      itemListElement: quickFixes.flatMap(({ category, items }) =>
        items.map(([name, desc, price, kind, target]) => ({
          "@type": "Offer",
          url: root + "fixes#quick-fixes",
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
const request = (topic: string, label: string, className = "btn outline") =>
  `<a class="${className}" href="#contact" data-topic="${topic}">${label}</a>`;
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
  return request(item[0], `${label} · ${item[2]}`);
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
const orderedCards = (order: readonly string[]) => {
  const live = sortedBuilds.map(([n, w, c, u, t]) => ({ html: workCard(n, w, c, u, t, "Live app", forContractors(n, w, true)), pro: forContractors(n, w, true) }));
  const shared = [...sharedBuilds]
    .sort((a, b) => order.indexOf(a[2]) - order.indexOf(b[2]))
    .map(([n, w, c, u, t]) => ({ html: workCard(n, w || c, c, u, t, "Obsidian build", forContractors(n, w, false)), pro: forContractors(n, w, false) }));
  const all = [...live, ...shared];
  return [...all.filter((x) => x.pro), ...all.filter((x) => !x.pro)].map((x) => x.html);
};
const contractorCount = [...builds.map((b) => forContractors(b[0], b[1], true)), ...sharedBuilds.map((b) => forContractors(b[0], b[1], false))].filter(Boolean).length;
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
 <div class="hirecta">${book("Talk to us first")}${request("Custom contract work", "Ask about custom work", "btn outline")}</div>
 <p class="fine">Need something not on the list? We scope contract work at a fixed project price, in writing, before we start.</p>
</div>`;
const founderSection = `<section id="founder" class="wrap scene founder">
 <div class="founderwrap glass"><img src="/forensics/leader-joseph.webp" width="1000" height="750" alt="Joseph Toney with his family" loading="lazy" decoding="async">
 <div><div class="tag">Why I built Aetheris</div>
 <h2>I know what it feels like to make payroll on Friday <em>and wonder where the profit went on Monday.</em></h2>
 <p>I led Marines in Iraq. Later, I ran construction crews and built two contracting companies. I wanted to know where the money went when everyone worked hard.</p>
 <p>That is why I started Aetheris. Bring me one job. We will follow the paperwork from the first call to the last payment.</p>
 <p class="foundersig"><strong>Joseph Toney</strong>, founder and CEO. Reviews every audit and owns the method. · <a ${external} href="${linkedin}">Joseph on LinkedIn</a> · <a href="#demo">Explore a published report</a></p></div></div>
</section>`;

const sampleSection = `<section class="band scene" id="reports">
 <div class="wrap sample-wrap">
   <div class="sample-intro reveal">
    <div class="tag">Sample audit · One page</div>
    <h2>Start with the <em>signed ticket.</em></h2>
    <p>Six hours at $125 per hour. The customer approved $750 of work that never reached the invoice. That is the first item to check with billing.</p>
    <p>See the math, who can fix each problem and what to check over the next 90 days. All six findings use fictional records.</p>
    <div class="actions">
     <a class="btn" href="/forensics/sample-audit.pdf" download="Aetheris-Sample-Audit.pdf">${icon("file")}Download sample PDF</a>
     <a class="guideLink" href="#sample-sheet" data-read>Read online</a><a class="guideLink" href="/sample-audit">Open full sample page</a>
    </div>
   </div>
   <a class="sample-preview" href="/forensics/sample-audit.pdf" ${external} aria-label="Open fictional sample audit PDF in a new tab">
    <div class="paper-back"></div>
    <div class="sample-page">
     <div class="sample-stamp">AETHERIS <span>01 / 01</span></div>
     <small>Illustrative audit · May</small>
     <strong>Ridgeway Mechanical</strong>
     <div class="paper-figure">$750 <span>Unbilled work</span></div>
     <div class="paper-lines"><span>Field ticket 2086 <b>6 hours</b></span><span>Approved rate <b>$125 / h</b></span><span>Invoiced extras <b>$0</b></span></div>
     <i></i><i></i><i></i>
    </div>
    <span class="seal"><img src="/forensics/seal.jpg" alt="" loading="lazy" width="1390" height="1536"></span>
   </a>
 </div>
 <details class="wrap sheet-holder" id="reader"><summary>Read the full sample audit</summary>${sampleSheet}</details>
</section>`;

const steps = [
 ["Trace the job", "Your records", "We compare a quote, job ticket, change order and invoice. We show you where the records disagree."],
 ["Check the cost", "Your numbers", "You can check each formula and the assumptions behind it. We keep unbilled work, cash costs, time and possible sales separate."],
 ["Choose the first fix", "Three priorities", "We rank three fixes by cost and likely impact. You see who needs to act and how to check the result."],
 ["Put the plan to work", "90 days", "We review the plan with you for an hour. You can run it with your team or ask us to price a separate build."],
] as const;

const flagshipSection = `<section id="audit" class="wrap scene audit-offer">
  <div class="opening">
   <div><div class="tag">Step 1 · Find</div><h2>The Margin<br><em>Leak Audit</em></h2></div>
   <div><p>${flagship.promise} <a href="/margin-leak-audit">See the full audit scope and price.</a></p><p class="price-note"><b>${flagship.price}</b> · One business area · ${flagship.time}</p></div>
  </div>
  <div id="how" class="servicegrid howsvc">
   <div class="core" role="img" aria-label="Four floating glass layers illuminate as you explore the audit.">
    <div class="assembly">${steps.map((_, i) => `<img class="slice s${i}" style="--z:${i - 1.5}" width="1050" height="1312" alt="" loading="lazy" decoding="async" src="/forensics/assembly.webp">`).join("")}<i class="beam"></i></div></div>
    <div class="rates">
     ${steps.map(([name, when, body], i) => `<details name="steps" ${i === 0 ? "open" : ""}><summary><b class="stepnum">${i + 1}</b>${name}<span>${when}</span></summary><p>${body}</p></details>`).join("")}
     <div class="howfoot">${book()}${request("Margin Leak Audit", "Ask about an audit", "guideLink")}</div>
    </div>
  </div>
</section>`;

const guaranteeSection = `<section id="guarantee" class="wrap scene">
 <div class="guarantee-panel glass">
  <div class="guarantee-intro"><div class="tag">Audit fee guarantee</div><h2>Three times <em>your fee.</em></h2>
   <p>${flagship.guarantee}</p>
   <p class="gtcounts">${flagship.counts}</p>
   <p>We show you the records and the math. The guarantee covers only verified unbilled work and avoidable costs you already paid. The amount you collect depends on the changes you make and what customers pay.</p>
  </div>
  <div class="thresholds">
    <table><caption>Refund thresholds for one business area</caption>
    <thead><tr><th>Audit</th><th>Fee paid</th><th>Refund if verified annual<br>loss that qualifies is below</th></tr></thead>
    <tbody><tr><th scope="row">Standard</th><td>${flagship.price}</td><td>${flagship.threshold}</td></tr>
    <tr><th scope="row"><a href="#founding">Founding</a></th><td>${founding.price}</td><td>${founding.threshold}</td></tr></tbody></table>
    <p>Send the requested records within 10 days. Submit a written claim within 14 days of the target date. See the full conditions below.</p>
  </div>
  <details class="gtterms"><summary>Read the guarantee and claim terms</summary>
   <div class="gtgroups">
    ${guarantees.map(({name,promise,detail})=>`<div><h4>${name}</h4><p>${promise}</p><p>${detail}</p></div>`).join("")}
    ${guaranteeTerms.map(([h, items]) => `<div><h4>${h}</h4><ul>${items.map((t) => `<li>${t}</li>`).join("")}</ul></div>`).join("")}
   </div>
  </details>
 </div>
</section>`;

const foundingSection = `<section class="wrap scene" id="founding">
 <div class="founding glass">
  <div><div class="tag">Founding contractor program</div>
   <h2>Five companies.<br><em>Direct access to Joseph.</em></h2>
   <p>We are selecting five commercial contractors for a Margin Leak Audit at <strong>${founding.price}</strong>, half the standard fee. We want your feedback on how the plan works in the field.</p>
   <p>Joseph reviews every audit. Braden Roberts, our COO, runs scheduling, delivery and each system build, so five audits at once stay on time.</p>
  </div>
  <div><ul class="flaggets">${founding.perks.map((perk) => `<li>${perk}</li>`).join("")}</ul>
   <p class="foundask">${founding.ask}</p>
   ${request("Founding contractor application","Apply for a founding position")}
  </div>
 </div>
</section>`;

const quickFixSection = `<section id="quick-fixes" class="wrap chapter scene">
 <div class="opening"><div><div class="tag">Optional services</div><h2>Quick fixes <em>from ${fixFrom}.</em></h2></div>
 <p>Choose one task. We agree on the price, deadline and target before work begins. You can also <a href="/work">browse our work</a>.</p></div>
 <div class="fixgroups">${quickFixes
   .map(
     ({ problem, category, slug, headline, body, tools, fix, cta, items }) => `<div class="fixgroup reveal" id="${slug}"><h3>${category}</h3><p class="fixquote">“${problem}.”</p><p class="fixlead"><strong>${headline}</strong> ${body}</p>
 <div class="fixtools"><span>Shows up in</span>${tools.map((t) => `<i>${t}</i>`).join("")}</div>
 <div class="fixhow glass"><p><strong>How we fix it.</strong> ${fix}</p>${ctaButton(cta, items)}</div>
 <div class="fixrow">${items
       .map(
         ([name, text, price, kind, target]) => `<div class="fixcard glass"><span class="fixkind">${kind}</span><h4>${name}</h4><p>${text}</p><p class="fixtarget"><strong>Guaranteed:</strong> ${target}</p><div class="fixfoot"><span class="fixprice">${price}</span>${request(name, "Request this", "link")}</div></div>`,
       )
       .join("")}</div></div>`,
   )
   .join("")}</div>
 <p class="fine fixfine">Prices cover our work. We bill software, text message and phone number fees at cost. If you start a larger engagement within 30 days, we credit the full price of your quick fix. Our <a href="#guarantee">results guarantee</a> covers every quick fix target.</p>
 <div class="bigjobs" id="services"><h3>Need more than one fix?</h3><ul>${services.map(([name, price]) => `<li><strong>${name}</strong><span>${price}</span></li>`).join("")}</ul><p class="fine">Scope sets the price. We quote software, API usage and third party fees separately. <a href="#questions">See what an assessment includes</a>.</p></div>
 ${hireSection}
</section>`;


const fixPrice = new Map<string, string>(quickFixes.flatMap(({ items }) => items.map(([name, , price]) => [name, price] as const)));
const fixSlug = (name: string) => name.toLowerCase().replace(/[^a-z]+/g, "-");
const systemSection = `<section id="system" class="wrap scene system">
 <div class="opening"><div><div class="tag">How we work</div><h2>Find. Fix. <em>Watch.</em></h2></div>
 <p>${promise} Start at any step. If you already know the problem, buy the fix.</p></div>
 <ol class="systemgrid">${system.map(({ step, name, line, price, unit, href }, i) => `<li class="glass"><span class="stepnum">${i + 1}</span><h3>${step}</h3><p class="sysname">${name}</p><p>${line}</p><p class="sysprice"><b>${price}</b><span>${unit}</span></p><a class="guideLink" href="${href}">See ${name}</a></li>`).join("")}</ol>
 <details class="compare"><summary>How this differs from an agency, consultant or software</summary><table><tbody>${compare.map(([who, does]) => `<tr${who === "Aetheris" ? ' class="us"' : ""}><th scope="row">${who}</th><td>${does}</td></tr>`).join("")}</tbody></table></details>
</section>`;
const fixCard = ([name, loss, how, start]: (typeof leakFixes)[number]) => `<li class="glass" id="${fixSlug(name)}"><h3><a href="/fixes/${fixSlug(name)}">${name}</a></h3><p class="fixloss">${loss}</p><p>${how}</p><p class="fixstart">${fixPrice.has(start) ? `Fixed price: <b>${fixPrice.get(start)}</b>` : "Price set by the audit"}</p>${request(name, "Ask about this fix", "link")}</li>`;
const fixesSection = `<section id="fixes" class="wrap scene fixes">
 <div class="opening"><div><div class="tag">Step 2 · Fix</div><h2>Named fixes.<br><em>Fixed prices.</em></h2></div>
 <p>Each fix is named for the loss it stops. We agree on the price, deadline and target before work begins. <a href="/fixes">See all fixes and prices</a>.</p></div>
 <ul class="leakfixes">${leakFixes.slice(0, 6).map(fixCard).join("")}</ul>
 <p class="fine"><a href="/fixes">See all ${leakFixes.length} fixes</a> · Larger builds: pilot projects from $10,000. We quote software and third party fees separately.</p>
</section>`;
const leakWatchSection = `<section id="leak-watch" class="wrap scene leakwatch">
 <div class="opening"><div><div class="tag">Step 3 · Watch</div><h2>Leak Watch.<br><em>So it stays fixed.</em></h2></div>
 <p>After a fix, we check your records on a schedule. When a job, an invoice and a purchase do not agree, you get one short alert: the record, the amount and who needs to act. No new dashboard to learn.</p></div>
 <div class="watchgrid">
  <figure class="watchalert glass" aria-label="Example Leak Watch alert"><figcaption><span class="tag">Leak Watch alert</span><b>${leakWatch.alert.total}</b><span>possible exposure to review</span></figcaption>
   <ul>${leakWatch.alert.items.map(([kind, detail, amt]) => `<li><div><strong>${kind}</strong><span>${detail}</span></div><b>${amt}</b></li>`).join("")}</ul>
   <p class="fine">${leakWatch.alert.note}</p></figure>
  <div class="watchplans">
   <ul>${leakWatch.tiers.map(([name, price, text]) => `<li class="glass"><h3>${name}</h3><p class="sysprice"><b>${price}</b><span>per month</span></p><p>${text}</p></li>`).join("")}</ul>
   <p class="fine">${leakWatch.rule} ${leakWatch.status}</p>
   ${request("Leak Watch pilot", "Ask about the Leak Watch pilot")}
  </div>
 </div>
 <div class="ledger glass" id="leak-ledger"><h3>Your Leak Ledger</h3><p>One page that grows for as long as we work together. Each kind of money stays in its own column, so nothing is counted twice.</p>
  <dl>${ledgerColumns.map(([h, t]) => `<div><dt>${h}</dt><dd>${t}</dd></div>`).join("")}</dl>
  <p class="fine">Every line links to the record behind it. Your ledger becomes the case study only if you approve it.</p></div>
</section>`;
const methodSection = `<section id="method" class="wrap split scene">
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
</section>`;
const leadershipSection = `<section id="leadership" class="wrap chapter scene">
 <div class="opening reveal"><div><div class="tag">Aetheris leadership</div><h2>We run businesses.<br><em>We raise families.</em></h2></div>
 <p>Aetheris opened in 2026 in Noblesville, Indiana. We built it for commercial contractors across the United States, from HVAC and plumbing to roofing, electrical and fire protection.</p></div>
 <ul class="proofstrip">${trust.competence.map(([h, p]) => `<li title="${p}"><strong>${h}</strong></li>`).join("")}</ul>
 <p class="proofnote">Joseph's work before Aetheris: marketing and lead-flow reviews for more than 3,000 businesses, and systems built for manufacturing, construction and aerospace companies.</p>
 <div class="leadgrid">${leaders
   .filter((leader) => !("story" in leader))
   .map(
     (leader) => `<figure class="leader glass reveal${"story" in leader ? " leadceo" : ""}">${"story" in leader ? "" : `<img src="${leader.photo}" width="1000" height="750" alt="${leader.alt}" loading="lazy" decoding="async">`}<figcaption><h3>${leader.name}</h3><div class="leadrole">${leader.role}</div><p>${leader.bio}</p>${
       "linkedin" in leader
         ? `<div class="show-links"><a class="guideLink" ${external} href="${leader.linkedin}">${leader.name.split(" ")[0]} on LinkedIn</a></div>`
         : ""
     }${
       "story" in leader
         ? `<div class="show-links"><a class="guideLink" href="#founder">Read Joseph's story</a><a class="guideLink" ${external} href="${linkedin}">Joseph on LinkedIn</a></div>`
         : ""
     }</figcaption></figure>`,
   )
   .join("")}</div>
</section>`;
const businessContact = `<section id="contact" class="end scene">
 <div class="connection" aria-hidden="true"><img src="/forensics/contact.webp" loading="lazy" decoding="async" alt="" width="2020" height="748"><i></i></div>
 <div class="wrap contact-grid">
  <div>
   <div class="tag">Talk to Aetheris</div>
   <h2>Which job still <em>bothers you?</em></h2>
   <p>Bring one example. In 20 minutes, we will help you choose the first record to check. The call is free.</p>
   <div class="actions">${book()}</div>
   <div class="direct"><a href="tel:${phone}">${icon("phone")}(317) 376-2110</a><a id="direct-email" href="mailto:${email}">${icon("mail")}${email}</a></div>
  </div>
  <form id="business-form" class="glass" action="/#contact" method="post">
   <h3 id="request-title">Send a question</h3>
   <div id="request-fields">
    <label>What can we help with?<select name="topic"><optgroup label="Start here">${subjects.slice(0, 5).map(s=>`<option>${s}</option>`).join("")}</optgroup><optgroup label="A specific quick fix">${subjects.slice(5).map(s=>`<option>${s}</option>`).join("")}</optgroup></select></label>
    <div class="contact-row"><label>Name<input name="name" autocomplete="name" maxlength="100" required></label>
    <label>Email<input name="email" type="email" autocomplete="email" maxlength="254" required></label></div>
    <label>Company <span>(optional)</span><input name="company" autocomplete="organization" maxlength="100"></label>
    <fieldset class="fitcheck"><legend>Quick fit check</legend>
     <div class="contact-row"><label>Trade<select name="trade" required><option value="">Choose one</option>${fit.trade.map((o) => `<option>${o}</option>`).join("")}</select></label>
     <label>Yearly revenue<select name="revenue" required><option value="">Choose one</option>${fit.revenue.map((o) => `<option>${o}</option>`).join("")}</select></label></div>
     <div class="contact-row"><label>Biggest problem<select name="problem" required><option value="">Choose one</option>${fit.problem.map((o) => `<option>${o}</option>`).join("")}</select></label>
     <label>How soon?<select name="timeline" required><option value="">Choose one</option>${fit.timeline.map((o) => `<option>${o}</option>`).join("")}</select></label></div>
    </fieldset>
    <label>What have you already tried that did not work? <span>(optional)</span><textarea name="tried" rows="2" maxlength="600"></textarea></label>
    <label><span id="message-label">What happened?</span><textarea name="message" rows="3" maxlength="1500" required aria-describedby="request-note"></textarea></label>
    <label hidden>Leave this empty<input name="fax" tabindex="-1" autocomplete="off"></label>
    <p id="request-note">A short description is enough. Leave out customer names and private records. We use your email to reply.</p>
    <button class="btn" type="submit">${icon("mail")}<span>Send request</span></button>
   </div>
   <p id="request-status" role="status" tabindex="-1"></p>
   <div id="request-next" class="request-next" hidden>
    <div data-next="book"><p><strong>You are a fit for a call.</strong> Pick a time with Dean now so your request does not wait for a reply.</p>${book("Pick a time now")}</div>
    <div data-next="tools"><p><strong>Start with the free tools.</strong> They show where to look first. We will still reply by email.</p><div class="actions"><a class="btn" href="/owner-score">Take the Owner Score</a><a class="btn outline" href="/learn">Read the answers</a></div></div>
   </div>
   <a class="guideLink" id="request-fallback" href="mailto:${email}" hidden>Open a draft in your email app</a>
  </form>
 </div>
</section>`;
const homepage =
  head(title, description, graph) +
  header +
  `
${systemSection}
${founderSection}
${investigation}
${sampleSection}
${flagshipSection}
${guaranteeSection}
${fixesSection}
${leakWatchSection}
${foundingSection}
${leadershipSection}
<section class="wrap resources buyer-tools" id="tools">
 <h2>Tools for your team</h2>
 <div><a class="guideLink" href="/owner-score">Free Owner Score</a>${request("Free Leak Scan","Request a free scan","guideLink")}<a class="guideLink" href="/work" id="work">Browse our work</a><a class="guideLink" href="/calculator">Loss calculator</a><a class="guideLink" href="/fixes#fix-catalog">Full fix catalog</a><a class="guideLink" href="/learn">Guides and glossary</a></div>
</section>
<section id="questions" class="wrap split scene">
 <div class="faqside"><div class="tag">Frequently asked questions</div><h2>Before we talk.</h2>
 <div class="knot" aria-hidden="true"><canvas></canvas></div>
 <div class="faqask glass"><h3>Still have a question?</h3><p>Ask it on a free 20-minute call. Bring one job that still bothers you.</p><div class="actions">${book()}</div><p class="faqmore"><a href="tel:${phone}">(317) 376-2110</a> · <a href="/learn">Read ${learnTerms.length} more answers</a></p></div></div>
 <div class="answers reveal">${faq.map(([q, a], i) => `<details name="questions" ${i === 0 ? "open" : ""}><summary>${q}</summary><p>${a}</p></details>`).join("")}</div>
</section>
${businessContact}</main><script type="module" src="/forensics/investigation.js"></script><script type="module" src="/forensics/contact.js"></script>${footer}`;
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
   <div><a class="tag" href="/calculator">${g.area} guide</a><h1>${g.title}</h1><p>${g.intro}</p>
   <div class="actions"><a class="btn" href="/calculator#${g.area.toLowerCase()}">Use the calculator</a></div></div>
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
 <p>Answer ten questions. See where decisions depend on you and what to check first. Your answers stay in this browser unless you choose to email your results.</p></div>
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
   <label>Hours per week you spend on work someone else could do<input type="number" name="hours" min="0" max="100" step="1" placeholder="0" inputmode="numeric"></label>
   <label>What one hour of your time is worth ($)<input type="number" name="rate" min="0" max="2000" step="5" placeholder="0" inputmode="numeric"></label>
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
  <form id="owner-email" class="owner-email" action="/" method="post">
   <h3>Email me my full results</h3>
   <p>Get your score, your biggest gap and three fixes in your inbox now. One email. No list.</p>
   <input type="hidden" name="topic" value="Owner Score results"><input type="hidden" name="message" id="owner-email-message" value="">
   <div class="contact-row"><label>Name<input name="name" autocomplete="name" maxlength="100" required></label><label>Email<input name="email" type="email" autocomplete="email" maxlength="254" required></label></div>
   <label>Company <span>(optional)</span><input name="company" autocomplete="organization" maxlength="100"></label>
   <label hidden>Leave this empty<input name="fax" tabindex="-1" autocomplete="off"></label>
   <button class="btn" type="submit">${icon("mail")}<span>Email my results</span></button>
   <p id="owner-email-status" role="status"></p>
  </form>
  <p class="fine">The time cost is your hours multiplied by your rate over 52 weeks. It values your time. It is not a forecast of savings.</p>
 </div>
</section>
${contact}</main>
<script type="application/json" id="owner-fixes">${JSON.stringify(
      Object.fromEntries(
        quickFixes.map(({ slug, category }) => [
          slug,
          { category },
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
 <p>Field service tools, quoting pipelines, CRMs, dashboards, AI tools and sites. The ${contractorCount} builds for contractors come first. Every card opens a live build in a new tab.</p></div>
 <div class="worktools"><label class="worksearch"><span class="sr">Search builds</span><input type="search" placeholder="Search: roofing, quote, CRM, HVAC…" autocomplete="off"></label><span class="workcount" aria-live="polite">${totalBuilds} builds</span></div>
 <div class="workfilters" role="group" aria-label="Filter builds"><button type="button" class="on" data-cat="all">All</button><button type="button" data-cat="contractors">For contractors (${contractorCount})</button>${allCats.map((c) => `<button type="button" data-cat="${c}">${c}</button>`).join("")}</div>
 <div class="workgrid">${orderedCards(allCats).join("")}</div>
 <div class="workpager" role="navigation" aria-label="Build pages" hidden><button type="button" class="btn outline" data-step="-1">← Previous</button><span class="workpageof" aria-live="polite"></span><button type="button" class="btn outline" data-step="1">Next →</button></div>
 <p class="worknone" hidden>No builds match. Try another word, or <a href="${calendar}" ${external}>tell us what you need</a>.</p>
 <div class="actions">${book()}<a class="btn outline" href="/#quick-fixes">See quick fixes</a></div>
</section>
${contact}</main>${footer}`,
);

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
  <section class="glass"><h2>Example</h2><p>${t.example}</p><p class="learnnote">${t.source ? `<a href="${t.source}" target="_blank" rel="noopener">Read the source example</a> · ` : "Run the same math on your own records. · "}<a href="/#demo">Open the investigation</a></p></section>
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

const auditUrl = root + "margin-leak-audit";
const auditTitle = "Margin Leak Audit for Commercial Contractors | Aetheris";
const auditDescription = "A fixed-price business process audit. Verify unbilled work and avoidable paid costs, trace evidence, and get a 90 day action plan.";
documents.set("/margin-leak-audit", head(auditTitle, auditDescription, [
  { "@type": "WebPage", "@id": auditUrl + "#page", url: auditUrl, name: auditTitle, description: auditDescription, isPartOf: { "@id": site["@id"] }, mainEntity: { "@id": root + "#audit" } },
  { "@type": "Service", "@id": root + "#audit", url: auditUrl, name: flagship.name, description: auditDescription, provider: { "@id": org["@id"] }, areaServed: { "@type": "Country", name: "United States" }, offers: [{ "@type": "Offer", name: "Standard audit", price: 2500, priceCurrency: "USD", url: auditUrl }, { "@type": "Offer", name: "Founding audit", price: 1250, priceCurrency: "USD", url: root + "#founding", description: founding.ask }] },
  crumbs("Margin Leak Audit", auditUrl)
], "margin-leak-audit") + baseHeader + `
<article class="wrap learn scene">
<div class="crumbs"><a href="/">Home</a> / Margin Leak Audit</div>
<div class="tag">Business process audit</div><h1>The Margin Leak Audit</h1>
<p class="learnanswer">${auditDescription}</p>
<p>For commercial HVAC, electrical, mechanical, roofing, plumbing and fire protection contractors. Start with one area: estimating and sales, field operations, or office and billing.</p>
<div class="learngrid">
<section class="glass"><h2>Price and delivery</h2><p>${flagship.price} for one business area. ${founding.spots} eligible founding contractors can apply for the ${founding.price} rate. Delivery takes ${flagship.time} after kickoff requirements are met.</p><a href="/#founding">Founding program</a></section>
<section class="glass"><h2>What you receive</h2><ul>${flagship.gets.map(x=>`<li>${x}</li>`).join("")}</ul></section>
<section class="glass"><h2>Records we review</h2><p>For the selected area, we agree on a checklist. Examples include signed change orders, invoices, bid logs, timecards, software bills and access logs. Do not send passwords or private records before we agree on a secure transfer method.</p></section>
<section class="glass"><h2>Audit fee guarantee</h2><p>${flagship.guarantee}</p><p>${flagship.counts}</p><p>Thresholds: ${flagship.threshold} standard, ${founding.threshold} founding. We cannot guarantee cash collection.</p><a href="/#guarantee">Read all conditions</a></section>
</div><h2>See how it works</h2><p><a href="/sample-audit">Read the fictional sample audit</a> or <a href="/#investigation">try the interactive investigation</a>. Implementation is priced separately.</p>
<div class="actions">${book()}</div><aside class="learnmore"><h2>Related questions</h2><ul>${learnTerms.filter(t=>["business-audit-cost","find-business-money-leaks","business-forensics"].includes(t.slug)).map(t=>`<li><a href="/learn/${t.slug}">${t.question}</a></li>`).join("")}</ul></aside></article>${contact}</main>${footer}`);

const fixesUrl = root + "fixes";
const fixesTitle = "Leak Fixes for Contractors: Named Fixes, Fixed Prices | Aetheris";
const fixesDescription = "Twelve named fixes for commercial contractors, from Change Order Catcher to Payment Watch. Each stops one loss, with a fixed price, a deadline and a measured target.";
documents.set("/fixes", head(fixesTitle, fixesDescription, [
  { "@type": "WebPage", "@id": fixesUrl + "#page", url: fixesUrl, name: fixesTitle, description: fixesDescription, isPartOf: { "@id": site["@id"] } },
  { "@type": "ItemList", "@id": fixesUrl + "#list", name: "Aetheris Leak Fixes", itemListElement: leakFixes.map(([name, loss], i) => ({ "@type": "ListItem", position: i + 1, item: { "@type": "Service", name, description: loss, url: fixesUrl + "#" + fixSlug(name), provider: { "@id": org["@id"] } } })) },
  crumbs("Leak Fixes", fixesUrl)
], "fixes") + baseHeader + `
<section class="wrap learn scene fixes">
<div class="crumbs"><a href="/">Home</a> / Leak Fixes</div>
<div class="tag">Find · Fix · Watch</div><h1>Leak Fixes</h1>
<p class="learnanswer">Each fix is named for the loss it stops. We agree on the price, deadline and target before work begins. If you already know the problem, you can buy the fix without an audit. If you do not, the <a href="/margin-leak-audit">Margin Leak Audit</a> finds it first.</p>
<ul class="leakfixes">${leakFixes.map(fixCard).join("")}</ul>
<p>After a fix, <a href="/#leak-watch">Leak Watch</a> checks your records so the leak does not come back.</p>
<div class="actions">${book()}</div>
</section>
<div class="wrap more-services"><details open id="fix-catalog"><summary>Fix catalog with prices and guaranteed targets</summary>${quickFixSection}</details></div>
${businessContact}</main><script type="module" src="/forensics/contact.js"></script>${footer}`);

// Simple content pages share one shell.
const simplePage = (path: string, title: string, description: string, crumb: string, body: string, graph: object[] = [], extra = "") => {
  const url = root + path.slice(1);
  documents.set(path, head(title, description, [
    { "@type": "WebPage", "@id": url + "#page", url, name: title, description, isPartOf: { "@id": site["@id"] } },
    ...graph,
    crumbs(crumb, url),
  ], path.slice(1).replaceAll("/", "-")) + baseHeader + body + businessContact + '</main><script type="module" src="/forensics/contact.js"></script>' + extra + footer);
};

simplePage("/calculator", "Contractor Loss Calculator: Missed Bids, Ad Spend, Office Time | Aetheris",
  "Estimate what unanswered bid requests, untracked ad spend and repeat office work cost your contracting company each month. Change the inputs to match your records.",
  "Calculator", `<div class="wrap crumbs" style="padding-top:28px"><a href="/">Home</a> / Calculator</div>${methodSection}
<section class="wrap resources"><h2>Guides for your team</h2><div><a class="guideLink" href="/learn">${icon("book")}Contractor glossary</a>${guides.map((g) => `<a class="guideLink" href="/${g.slug}">${icon("book")}${g.link}</a>`).join("")}</div></section>`);

const leakSlug = (name: string) => "/fixes/" + fixSlug(name);
for (const [i, fix] of leakFixes.entries()) {
  const [name, loss, how, start] = fix;
  const d = fixDetails[name];
  const term = learnTerms.find((t) => t.slug === d.learn);
  const price = fixPrice.get(start);
  const related = leakFixes.filter((_, j) => j !== i && (j === (i + 1) % leakFixes.length || j === (i + leakFixes.length - 1) % leakFixes.length));
  const url = root + leakSlug(name).slice(1);
  const desc = `${name} by Aetheris stops one loss for commercial contractors: ${loss.charAt(0).toLowerCase() + loss.slice(1, -1)}. ${price ? "Fixed price " + price + "." : "Priced after the Margin Leak Audit."} Measured target, guaranteed.`;
  simplePage(leakSlug(name), `${name}: ${loss.slice(0, -1)} | Aetheris Leak Fix`, desc, name, `
<article class="wrap learn scene fixpage">
<div class="crumbs"><a href="/">Home</a> / <a href="/fixes">Leak Fixes</a> / ${name}</div>
<div class="tag">Step 2 · Fix</div><h1>${name}</h1>
<p class="learnanswer"><strong>Stops:</strong> ${loss} ${how}</p>
<div class="learngrid">
 <section class="glass"><h2>Signs you need it</h2><ul>${d.signs.map((x) => `<li>${x}</li>`).join("")}</ul></section>
 <section class="glass"><h2>Records we compare</h2><p>${d.records}</p></section>
 <section class="glass"><h2>What we measure</h2><p>${d.measure} We read it from your own logs before and after the fix.</p></section>
 <section class="glass"><h2>Price</h2><p>${price ? `Fixed price: <b>${price}</b>. We agree on the deadline and target before work begins. If we miss the target and cannot fix it within 14 days, we refund our fee.` : `The <a href="/margin-leak-audit">Margin Leak Audit</a> measures this loss in your records first. Then we quote a fixed price for the fix, with a deadline and a target.`}</p><a href="/#guarantee">Guarantee terms</a></section>
</div>
<p>After the fix, <a href="/leak-watch">Leak Watch</a> checks the same records so the loss does not come back.${term ? ` Read more: <a href="/learn/${term.slug}">${term.question}</a>` : ""}</p>
<div class="actions">${book()}${request(name, "Ask about " + name)}</div>
<aside class="learnmore"><h2>Related fixes</h2><ul>${related.map(([n, l]) => `<li><a href="${leakSlug(n)}">${n}</a>: ${l}</li>`).join("")}<li><a href="/fixes">All ${leakFixes.length} fixes</a></li></ul></aside>
</article>`, [{ "@type": "Service", "@id": url + "#service", url, name, description: desc, serviceType: "Business process fix", provider: { "@id": org["@id"] }, areaServed: { "@type": "Country", name: "United States" }, ...(price ? { offers: { "@type": "Offer", price: Number(price.replace(/[^0-9.]/g, "")), priceCurrency: "USD", url } } : {}) }]);
}

simplePage("/leak-watch", "Leak Watch: Profit Monitoring for Contractors | Aetheris",
  "Leak Watch checks your jobs, invoices, purchases and payments on a schedule after a fix. When records disagree, you get one alert with the record, the amount and who acts. From $1,500 a month.",
  "Leak Watch", `
<article class="wrap learn scene">
<div class="crumbs"><a href="/">Home</a> / Leak Watch</div>
<div class="tag">Step 3 · Watch</div><h1>Leak Watch</h1>
<p class="learnanswer">Leak Watch keeps a fixed leak from coming back. We check your records on a schedule. When a job, an invoice and a purchase do not agree, you get one short alert: the record, the amount and who needs to act. You do not learn a new dashboard.</p>
</article>
${leakWatchSection.replace('<section id="leak-watch" class="wrap scene leakwatch">', '<section id="leak-watch-plans" class="wrap scene leakwatch">').replace(/<div class="opening">[\s\S]*?<\/div><\/div>\n/, "")}
<section class="wrap learn"><div class="learngrid">
 <section class="glass"><h2>What it reads</h2><p>Only the systems we agree on, such as your accounting, job management, dispatch, purchasing and payroll records. We ask for read-only access or scheduled exports. See <a href="/security">how we handle your data</a>.</p></section>
 <section class="glass"><h2>How a check works</h2><p>${leakWatch.rule}</p></section>
 <section class="glass"><h2>Where it starts</h2><p>Leak Watch starts after a <a href="/margin-leak-audit">Margin Leak Audit</a> or a <a href="/fixes">Leak Fix</a>, so we know which records to check and what normal looks like.</p></section>
 <section class="glass"><h2>Current status</h2><p>${leakWatch.status}</p></section>
</div><div class="actions">${book()}</div></section>`,
  [{ "@type": "Service", "@id": root + "leak-watch#service", url: root + "leak-watch", name: "Leak Watch", serviceType: "Contractor profit monitoring", provider: { "@id": org["@id"] }, offers: leakWatch.tiers.map(([n, p]) => ({ "@type": "Offer", name: "Leak Watch " + n, price: Number(p.replace(/[^0-9.]/g, "")), priceCurrency: "USD", unitText: "MONTH" })) }]);

const ledgerFix: Record<string, string> = { "Lead forms and phone line": "Bid Clock", "Visitor tracking": "Revenue Trace", "Menu and page labels": "Booking Fix", "Homepage and reviews": "Website Leak Scan", "Pipeline path": "Quote Guardian", "Owner inbox": "Owner Offload" };
const ledgerLink = (n: string) => (leakFixes.some(([f]) => f === n) ? `<a href="${leakSlug(n)}">${n}</a>` : `<a href="/fixes#fix-catalog">${n}</a>`);
const ledgerTotal = demo.findings.reduce((sum, f) => sum + f.impact, 0);
simplePage("/leak-ledger", "Leak Ledger: Track Business Losses Found and Fixed | Aetheris",
  "The Leak Ledger is the record Aetheris keeps for each client: every loss found, its dollar value, the fix and the result. Identified, recovered, avoided and open money stay separate.",
  "Leak Ledger", `
<article class="wrap learn scene ledgerpage">
<div class="crumbs"><a href="/">Home</a> / Leak Ledger</div>
<div class="tag">Find · Fix · Watch</div><h1>The Leak Ledger</h1>
<p class="learnanswer">Every client gets one ledger that grows for the whole time we work together. It lists each loss we found, its dollar value, the fix and the result. Each kind of money stays in its own column, so nothing is counted twice.</p>
<dl class="ledgercols">${ledgerColumns.map(([h, t]) => `<div class="glass"><dt>${h}</dt><dd>${t}</dd></div>`).join("")}</dl>
<h2>Example: ${demo.company}</h2>
<p>Built from the published <a href="${demo.report}" target="_blank" rel="noopener">${demo.company} Golden Report</a>. The amounts are modeled annual estimates from public information, at the low end of each range. They are not verified losses. Recovered and avoided stay at $0 until a client makes a fix and the records show the result.</p>
<div class="ledgertable glass"><table><thead><tr><th scope="col">Finding</th><th scope="col">Modeled per year</th><th scope="col">Fix</th><th scope="col">Recovered</th><th scope="col">Status</th></tr></thead>
<tbody>${demo.findings.map((f) => `<tr><th scope="row">${f.file}</th><td>$${f.impact.toLocaleString("en-US")}</td><td>${ledgerLink(ledgerFix[f.file] ?? "Margin Leak Audit")}</td><td>$0</td><td>Open</td></tr>`).join("")}</tbody>
<tfoot><tr><th scope="row">Total</th><td>$${ledgerTotal.toLocaleString("en-US")}</td><td></td><td>$0</td><td>${demo.findings.length} open</td></tr></tfoot></table></div>
<p>A client ledger uses verified figures from your own records, with a link from every line to the record behind it. It becomes a case study only if you approve it.</p>
<div class="actions">${book()}<a class="btn outline" href="/#investigation">Try the investigation</a></div>
</article>`);

simplePage("/security", "Data Security and Confidentiality | Aetheris",
  "How Aetheris handles contractor records during an audit, a fix or Leak Watch: what we ask for, how files move, who sees them and what happens when the work ends.",
  "Data security", `
<article class="wrap learn scene">
<div class="crumbs"><a href="/">Home</a> / Data security</div>
<div class="tag">Trust</div><h1>How we handle your records</h1>
<p class="learnanswer">We need some of your records to find a leak. You decide which ones. We ask for the least we need, we move them by a method we agree on first, and only the people working on your project see them.</p>
<div class="learngrid">
 <section class="glass"><h2>What we ask for</h2><p>A checklist for the area we review, such as change orders, invoices, bid logs, timecards and software bills. Exports or read-only access are enough. We do not need your bank logins.</p></section>
 <section class="glass"><h2>How files move</h2><p>We agree on a secure transfer method before you send anything. Do not send passwords or private records by email or the contact form.</p></section>
 <section class="glass"><h2>Who sees them</h2><p>Only the Aetheris team members on your project. We use your records for your project only. We sign your NDA or ours before records change hands, if you ask.</p></section>
 <section class="glass"><h2>When the work ends</h2><p>You keep every report, map and plan. When you ask in writing, we return or delete the records you sent us.</p></section>
 <section class="glass"><h2>Checked by a person</h2><p>Software helps us compare records. A person on our team checks every finding against the record before you see it.</p></section>
 <section class="glass"><h2>Case studies</h2><p>We publish nothing about your company without your written approval. You review the text and the numbers first.</p></section>
</div>
<p>Questions about a specific system or policy? Ask before you share anything.</p>
<div class="actions">${book()}${request("Business question", "Ask a security question")}</div>
</article>`);

const sampleUrl = root + "sample-audit";
const sampleTitle = "Sample Margin Leak Audit: Ridgeway Mechanical | Aetheris";
const sampleDescription = "Read a fictional contractor audit with six findings, evidence, calculations and a 90 day plan. Separate verified example costs from potential sales.";
documents.set("/sample-audit", head(sampleTitle, sampleDescription, [
  { "@type": "Article", "@id": sampleUrl + "#article", url: sampleUrl, headline: sampleTitle, description: sampleDescription, author: { "@id": org["@id"] }, publisher: { "@id": org["@id"] }, inLanguage: "en-US", isAccessibleForFree: true },
  crumbs("Sample audit", sampleUrl)
], "sample-audit") + baseHeader + `
<section class="wrap learn scene"><div class="crumbs"><a href="/">Home</a> / Sample audit</div><h1>Sample Margin Leak Audit</h1><p class="learnanswer">Ridgeway Mechanical is fictional. The records illustrate our method, not a client outcome.</p><div class="sheet-holder">${sampleSheet}</div><p><a href="/margin-leak-audit">See audit scope and price</a> · <a href="/#investigation">Try the investigation</a></p></section>${contact}</main>${footer}`);

// The marketing pages are complete HTML documents. Keep the portal and all
// application routes on the existing React shell, without sharing global CSS.
// Industry pages: one per trade. Answer first, the usual leaks, matching builds, the audit.
const industriesUrl = root + "industries";
const termFor = (slug: string) => learnTerms.find((t) => t.slug === slug);
for (const ind of industries) {
  const url = industriesUrl + "/" + ind.slug;
  const rx = new RegExp(ind.builds, "i");
  const matched = [
    ...sortedBuilds.filter(([n, w]) => rx.test(n + " " + w)).map(([n, w, c, u, t]) => workCard(n, w, c, u, t, "Live app", true)),
    ...sharedBuilds.filter(([n, w]) => rx.test(n + " " + w)).map(([n, w, c, u, t]) => workCard(n, w || c, c, u, t, "Obsidian build", true)),
  ].slice(0, 6);
  const example = "example" in ind ? ind.example : "";
  const source = "source" in ind ? ind.source : "";
  const graph = [
    {
      "@type": "Service",
      "@id": url + "#service",
      name: "Margin Leak Audit for " + ind.trade.toLowerCase(),
      serviceType: "Business process audit",
      description: ind.answer,
      provider: { "@id": org["@id"] },
      areaServed: { "@type": "Country", name: "United States" },
      audience: { "@type": "BusinessAudience", audienceType: ind.trade },
      offers: { "@type": "Offer", price: 2500, priceCurrency: "USD", url: root + "#audit" },
      url,
    },
    {
      "@type": "FAQPage",
      "@id": url + "#faq",
      mainEntity: [
        [ind.question, ind.answer],
        ...ind.leaks.map(([name, detail]) => ["What is " + name.toLowerCase() + " for " + ind.trade.toLowerCase() + "?", detail]),
      ].map(([name, text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } })),
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: root },
        { "@type": "ListItem", position: 2, name: "Industries", item: industriesUrl },
        { "@type": "ListItem", position: 3, name: ind.trade, item: url },
      ],
    },
  ];
  documents.set(
    "/industries/" + ind.slug,
    head(ind.question + " | Aetheris", ind.answer, graph, "industries/" + ind.slug) +
      baseHeader +
      `
<article class="wrap learn scene">
 <div class="crumbs" role="navigation" aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/industries">Industries</a> / <span>${ind.trade}</span></div>
 <div class="tag">For ${ind.trade.toLowerCase()}</div>
 <h1>${ind.question}</h1>
 <p class="learnanswer">${ind.answer}</p>
 <p class="learnby">By <a href="/#founder">Joseph Toney</a>, founder of Aetheris. Built and exited two contracting companies.</p>
 <div class="learngrid">${ind.leaks
   .map(([name, detail, slug]) => {
     const t = termFor(slug);
     return `<section class="glass"><h2>${name}</h2><p>${detail}</p>${t ? `<p class="learnnote"><a href="/learn/${t.slug}">${t.question}</a></p>` : ""}</section>`;
   })
   .join("")}${example ? `<section class="glass"><h2>From a published report</h2><p>${example}</p>${source ? `<p class="learnnote"><a href="${source}" target="_blank" rel="noopener">Read the full report</a></p>` : ""}</section>` : ""}</div>
 <section class="indaudit glass"><h2>Start with one area</h2><p>The Margin Leak Audit costs $2,500 for one business area and is delivered in 10 business days. You get the yearly dollar figure from your own records, where it leaks and the first three fixes. If the verified annual losses we find total less than three times the fee, we refund the fee.</p><div class="actions">${book()}<a class="btn outline" href="/#audit">See the audit</a></div></section>
 ${matched.length ? `<section class="indbuilds"><h2>Tools we have built for this trade</h2><div class="workgrid">${matched.join("")}</div><p class="learnnote"><a href="/work">See all builds</a></p></section>` : ""}
 <aside class="learnmore"><h2>Other trades</h2><ul>${industries.filter((o) => o.slug !== ind.slug).map((o) => `<li><a href="/industries/${o.slug}">${o.question}</a></li>`).join("")}</ul></aside>
</article>
${contact}</main>${footer}`,
  );
}
documents.set(
  "/industries",
  head("Business forensics by trade: HVAC, electrical, roofing, plumbing, mechanical, fire protection | Aetheris", "Where each commercial trade loses margin, how to measure it in your own records and how the Margin Leak Audit finds it.", [
    { "@type": "CollectionPage", "@id": industriesUrl + "#page", url: industriesUrl, name: "Industries we serve", isPartOf: { "@id": site["@id"] }, inLanguage: "en-US" },
    crumbs("Industries", industriesUrl),
  ], "industries") +
    baseHeader +
    `
<section class="wrap learn scene">
 <div class="tag">Industries</div><h1>Where your trade <em>loses margin.</em></h1>
 <p class="learnanswer">Each page shows the leaks we see most often in one commercial trade, how to measure them in your own records and the tools we have built for that trade.</p>
 <div class="learnlist">${industries.map((i) => `<a class="glass" href="/industries/${i.slug}"><strong>${i.trade}</strong><span>${i.answer}</span></a>`).join("")}</div>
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
