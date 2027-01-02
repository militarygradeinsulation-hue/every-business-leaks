import { redResourceDocument } from "./red-pages.server";
import { bookSection, guestSection } from "./guests";
import { legacyHomeLinks } from "./legacy-home-anchors";
import { sharedBuilds } from "./shared-builds";
import {
  guides,
  reports,
  faq,
  quickFixes,
  ownerQuestions,
  trust,
  leaders,
  builds,
  siteUpdated,
  learnTerms,
  industries,
  ledgerColumns,
} from "./content";
import {
  auditOffers,
  followOns,
  auditFee,
  auditPrice,
  combinedPrice,
  auditPageFaq,
} from "./advisory";
import {
  systemSection,
  auditSection,
  processSection,
  auditPageBody,
  trainingPageBody,
  paymentBody,
  intakeBody,
} from "./advisory-html";
import { demo, entity } from "./content";
import { aiSection, exposureSection, speedSection } from "./exposure";
import { investigation, sampleSheet, reportSheets, caseIntro } from "./investigation";
import { subjects, fit } from "./inquiry";
import header from "./hero.html?raw";
import { guestMailto, inbox as email } from "./contact";

const root = "https://businessforensics.tech/";
const showUrl = "https://www.youtube.com/@BusinessForensicArchitect";
const linkedin = "https://www.linkedin.com/in/thejosephtoney";
const googleProfile = "https://maps.google.com/?cid=9951649666115871135";
const phone = "+13173762110";
const calendar = "/#audit";
const external = 'target="_blank" rel="noopener"';
const logo = "/forensics/seal.jpg";
const brand = "Aetheris Technology";
const person = "Joseph Toney";
const asset = (i: number) => `/forensics/industry-${i}.webp`;
const icon = (name: string) => `<svg aria-hidden="true"><use href="#${name}"/></svg>`;
const book = (text = "Choose a paid audit") =>
  `<a class="btn" href="${calendar}">${icon("calendar")}${text}</a>`;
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
  "Business data leaks",
  "Public data exposure",
  "AI data exposure",
  "Competitive intelligence exposure",
  "CRM data quality",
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
  "@id": root + "#org",
  name: brand,
  alternateName: ["Aetheris", "Aetheris Business Forensics"],
  url: root,
  logo: { "@type": "ImageObject", url: root + logo.slice(1) },
  image: root + "forensics/business-forensics.jpg",
  slogan: entity.slogan,
  email,
  telephone: phone,
  priceRange:
    auditPrice +
    " per individual audit; " +
    combinedPrice +
    " for both",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Noblesville",
    addressRegion: "IN",
    addressCountry: "US",
  },
  areaServed: { "@type": "Country", name: "United States" },
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "sales",
    telephone: phone,
    email,
    url: root + "#audit",
    areaServed: "US",
    availableLanguage: "English",
  },
  founder: { "@id": entity.personId },
  employee: leaders.map((l) => ({ "@id": l.name === person ? entity.personId : leaderId(l.name) })),
  knowsAbout: topics,
  award: "Lovable Expert Partner 2026",
  hasMap: googleProfile,
  sameAs: [googleProfile, showUrl, linkedin, "https://aetheris.technology/"],
  description:
    entity.orgDescription +
    " Veteran owned. A scan finds possible leaks in 2 minutes or less. Paid audits prove them with company records.",
};
const founder = {
  "@type": "Person",
  "@id": entity.personId,
  name: person,
  alternateName: "Joseph Anthony Toney",
  jobTitle: entity.jobTitle,
  description: entity.personDescription,
  disambiguatingDescription:
    "Joseph Toney of Noblesville, Indiana, founder and CEO of Aetheris Technology.",
  url: entity.personalSite,
  mainEntityOfPage: root + "who-is-joseph-toney",
  image: root + "forensics/leader-joseph.webp",
  worksFor: { "@id": org["@id"] },
  homeLocation: { "@type": "Place", name: entity.location },
  alumniOf: [
    { "@type": "CollegeOrUniversity", name: "Liberty University" },
    { "@type": "CollegeOrUniversity", name: "Anderson University" },
  ],
  hasCredential: [
    {
      "@type": "EducationalOccupationalCredential",
      name: "M.S. Marketing",
      recognizedBy: { "@type": "CollegeOrUniversity", name: "Liberty University" },
    },
    {
      "@type": "EducationalOccupationalCredential",
      name: "IBM AI Engineering Professional Certificate",
      recognizedBy: { "@type": "Organization", name: "IBM" },
    },
    {
      "@type": "EducationalOccupationalCredential",
      name: "CS50: Introduction to AI with Python",
      recognizedBy: { "@type": "CollegeOrUniversity", name: "Harvard University" },
    },
  ],
  knowsAbout: [
    "Business Forensics",
    "Revenue leakage",
    "Revenue operations",
    "AI systems architecture",
    "CRM and workflow design",
    "Specialty trade contractors",
  ],
  memberOf: { "@type": "MilitaryOrganization", name: "United States Marine Corps Reserve" },
  sameAs: [
    linkedin,
    "https://www.youtube.com/@businessforensicarchitect",
    root,
    "https://aetheris.technology/",
    entity.personalSite,
  ],
};
const aifm = {
  "@type": "ScholarlyArticle",
  "@id": root + "who-is-joseph-toney#aifm",
  name: "Aetheris Integrated Forensic Methodology (AIFM), Version 2.0",
  author: { "@id": entity.personId },
  datePublished: "2026-11-01",
  about: "Business Forensics",
  numberOfPages: 70,
};
const blindSpotPaper = {
  "@type": "ScholarlyArticle",
  "@id": root + "who-is-joseph-toney#revenue-blind-spot",
  name: "The Revenue Blind Spot",
  author: { "@id": entity.personId },
  datePublished: "2026-11-01",
  about: "The Revenue Blind Spot",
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
  const socialType =
    guides.some((g) => g.slug === slug) || slug.startsWith("learn/") || slug === "sample-audit"
      ? "article"
      : "website";
  const escapeAttr = (value: string) =>
    value
      .replaceAll("&", "&amp;")
      .replaceAll('"', "&quot;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;");
  return `<!doctype html>
<html lang="en-US">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title.replaceAll("&", "&amp;")}</title>
<meta name="description" content="${escapeAttr(description)}">
<meta name="robots" content="${slug === "audit-payment" || slug === "audit-intake" ? "noindex,nofollow" : "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1"}">
<meta property="og:locale" content="en_US">
<link rel="alternate" type="text/plain" href="${root}llms.txt" title="Aetheris summary for AI assistants">
<meta name="google-site-verification" content="-QIr7x-_nVeV7kX5RAu4Mv8Gr8y3-uLaLOLsjxwAJE8">
<meta name="author" content="Aetheris Technology">
<meta name="theme-color" content="#060607">
<link rel="canonical" href="${url}">
<link rel="icon" href="/forensics/favicon.png"><link rel="apple-touch-icon" href="/forensics/favicon.png">
<meta property="og:type" content="${socialType}">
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
<link rel="stylesheet" href="/forensics/guests.css">
<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": [org, founder, ...team, site, ...graph] })}</script>
</head>`;
}
const footer = `<a href="#home" class="totop" aria-label="Back to top" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg><span>Top</span></a><footer><div class="wrap"><span>© 2026 Aetheris Technology <img class="footpartner" src="/partner/lovable-expert-partner-2026-badge.webp" width="640" height="146" alt="Lovable Expert Partner 2026" loading="lazy" decoding="async"></span><a href="/calculator">Calculator</a><a href="/sample-audit">Sample audit</a><a href="/margin-leak-audit">Audit &amp; pricing</a><a href="/ai-setup-audit">AI Setup Audit</a><a href="/combined-ai-audit">Combined AI Audit</a><a href="/owner-score">Owner Score</a><a href="/#speed">Free leak scan</a><a href="/#exposure">What we find</a><a href="/leak-ledger">Leak Ledger</a><a href="/security">Data security</a><a href="/work">Our work</a><a href="/learn">Learn</a><a href="/industries">Industries</a><a href="/podcast">Be a podcast guest</a><a href="/#questions">FAQ</a><a href="${linkedin}" target="_blank" rel="me noopener">LinkedIn</a><a href="${googleProfile}" target="_blank" rel="noopener">Find us on Google</a><a href="/#home">Home</a></div></footer>
<script type="module" src="/forensics/app.js"></script>
<script src="/forensics/futurist.js" defer></script>
<script src="/forensics/guests.js" defer></script>
<script src="/forensics/booking.js" defer></script>
</body></html>`;
const contact = `<section id="contact" class="end scene">
  <div class="connection" aria-hidden="true"><img src="/forensics/contact.webp" loading="lazy" decoding="async" alt="" width="2020" height="748"><i></i></div>
  <div class="wrap reveal">
    <div class="tag">Business forensics</div>
    <h2>They can see it.<br><em>Can you?</em></h2>
    <p>We find leaks in 2 minutes or less. Then we prove them with your records.</p>
    <div class="actions">${book()}<a class="btn outline" href="mailto:${email}?subject=Can%20we%20look%20at%20a%20problem%20in%20my%20business%3F">${icon("mail")}Email Aetheris</a></div>
    <div class="direct"><a href="tel:${phone}">${icon("phone")}(317) 376-2110</a><a href="mailto:${email}">${email}</a></div>
  </div>
</section>`;
const title = "Business Data Leaks Found in 2 Minutes or Less | Aetheris";
const description =
  "You have a data leak. We find publicly exposed company data that costs you money and leads, and that competitors can use. Most scans take 2 minutes or less.";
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
    speakable: {
      "@type": "SpeakableSpecification",
      cssSelector: [".hero h1", "#speed h2", "#questions .answers summary", "#questions .answers details p"],
    },
    hasPart: [
      { "@id": root + "#questions" },
      { "@id": root + "#investigation" },
      { "@id": root + "#reports" },
      ...guides.map((g) => ({ "@id": root + g.slug + "#article" })),
    ],
  },
  ...auditOffers.map((o) => ({
    "@type": "Service",
    "@id": root + o.slug + "#service",
    url: root + o.slug,
    name: o.name,
    description: o.summary,
    provider: { "@id": org["@id"] },
    offers: { "@type": "Offer", price: o.fee, priceCurrency: "USD", url: root + o.slug },
  })),
  {
    "@type": "WebApplication",
    "@id": root + "#investigation",
    url: root + "#investigation",
    name: "Interactive contractor investigation",
    description: caseIntro + " Compare six sets of records and check each calculation.",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Any",
    isAccessibleForFree: true,
  },
  {
    "@type": "DigitalDocument",
    "@id": root + "#reports",
    name: "Sample Business Audit",
    description: caseIntro,
    encodingFormat: "text/html",
    url: root + "sample-audit",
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
const catOrder = [
  "Trades & operations",
  "Sales & marketing",
  "Analytics",
  "Websites & brands",
  "AI tools",
];
const buildCats = [...new Set(builds.map((b) => b[2]))].sort(
  (a, b) => catOrder.indexOf(a) - catOrder.indexOf(b),
);
const sortedBuilds = [...builds].sort((a, b) => catOrder.indexOf(a[2]) - catOrder.indexOf(b[2]));
const totalBuilds = builds.length + sharedBuilds.length;
// Builds made for contractors go first, so a trade owner sees his world before anything else.
const contractorLive = new Set([
  "HVAC Field Pro",
  "FieldLine AI",
  "FieldLine",
  "EmberQuote",
  "NFPA 25 Quote Pipeline",
  "Aetheris Jobsite",
  "Vertex Roofing",
  "Business X-Ray",
  "Aetheris Command",
  "Aetheris Command Dashboard",
  "AuraInvoice",
]);
const tradeWords =
  /HVAC|roof|contractor|field service|field work|crew|dispatch|jobsite|construct|skilled trades|plumb|electric|estimator|technician|fire protection|fire command|NFPA|deficien|mechanical/i;
export const forContractors = (name: string, what: string, live: boolean) =>
  live ? contractorLive.has(name) : tradeWords.test(name + " " + what);
const workCard = (
  name: string,
  what: string,
  cat: string,
  url: string,
  thumb: string,
  kind: string,
  pro = false,
) =>
  `<a class="workcard glass${pro ? " pro" : ""}" data-cat="${cat}"${pro ? ' data-pro="1"' : ""} data-q="${(name + " " + what + " " + cat + (pro ? " contractor" : "")).toLowerCase().replace(/"/g, "")}" ${external} href="${url}"><img src="${thumb}" width="480" height="300" alt="Screenshot of ${name}" loading="lazy" decoding="async"><span class="workcat">${pro ? '<b class="probadge">For contractors</b> ' : ""}${cat} · ${kind}</span><strong>${name}</strong><span>${what}</span><em>Open live build</em></a>`;
const orderedCards = (order: readonly string[]) => {
  const live = sortedBuilds.map(([n, w, c, u, t]) => ({
    html: workCard(n, w, c, u, t, "Live app", forContractors(n, w, true)),
    pro: forContractors(n, w, true),
  }));
  const shared = [...sharedBuilds]
    .sort((a, b) => order.indexOf(a[2]) - order.indexOf(b[2]))
    .map(([n, w, c, u, t]) => ({
      html: workCard(n, w || c, c, u, t, "Obsidian build", forContractors(n, w, false)),
      pro: forContractors(n, w, false),
    }));
  const all = [...live, ...shared];
  return [...all.filter((x) => x.pro), ...all.filter((x) => !x.pro)].map((x) => x.html);
};
const contractorCount = [
  ...builds.map((b) => forContractors(b[0], b[1], true)),
  ...sharedBuilds.map((b) => forContractors(b[0], b[1], false)),
].filter(Boolean).length;
const founderSection = `<section id="founder" class="wrap scene founder">
 <div class="founderwrap glass"><img src="/forensics/leader-joseph.webp" width="1000" height="750" alt="Joseph Toney with his family" loading="lazy" decoding="async">
 <div><div class="tag">Why I built Aetheris</div>
 <h2>I know what it feels like to make payroll on Friday <em>and wonder where the profit went on Monday.</em></h2>
 <p>I led Marines in Iraq. Later, I ran construction crews and built two contracting companies. I wanted to know where the money went when everyone worked hard.</p>
 <p>That is why I started Aetheris. Start with an audit. We will identify the first problem, review the evidence and give your team a plan.</p>
 <p class="foundersig"><strong>${entity.title}</strong>. Founder and CEO of Aetheris Technology. Reviews every audit and owns the method. · <a href="/who-is-joseph-toney">Who is Joseph Toney?</a> · <a ${external} href="${linkedin}">LinkedIn</a> · <a href="#demo">Explore a published report</a></p>
 <p class="entityline">${entity.inventor} ${entity.proof}</p></div></div>
</section>`;

const sampleSection = `<section class="band scene" id="reports">
 <div class="wrap sample-wrap">
   <div class="sample-intro reveal">
    <div class="tag">Sample audit · One page</div>
    <h2>Start with the <em>signed ticket.</em></h2>
    <p>Six hours at $125 per hour. The customer approved $750 of work that never reached the invoice. That is the first item to check with billing.</p>
    <p>See the math, who can fix each problem and what to check over the next 90 days. The practice records illustrate the analysis; they are not a client result.</p>
    <div class="actions">
     <a class="btn" href="/sample-audit">${icon("file")}Read sample audit</a>
     <a class="guideLink" href="#sample-sheet" data-read>Read online</a><a class="guideLink" href="/sample-audit">Open full sample page</a>
    </div>
   </div>
   <a class="sample-preview" href="/sample-audit" aria-label="Open sample audit">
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
 ${reportSheets}
</section>`;

const methodSection = `<section id="method" class="wrap split scene">
 <div class="copy reveal">
  <div class="tag">How business forensics works</div>
  <div class="tabs" role="group" aria-label="Choose a business area">${guides.map((g, i) => `<button id="${g.area.toLowerCase()}" aria-controls="case-${i}" data-area="${i}" aria-pressed="${i === 0}">${g.area}</button>`).join("")}</div>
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
 <p class="proofnote">Joseph's work before Aetheris: marketing and lead-flow reviews for 100+ businesses at Hibu, two construction companies built and sold, and systems built for manufacturing, construction and aerospace companies.</p>
 <div class="leadgrid">${leaders
   .filter((leader) => !("story" in leader))
   .map(
     (leader) =>
       `<figure class="leader glass reveal${"story" in leader ? " leadceo" : ""}">${"story" in leader ? "" : `<img src="${leader.photo}" width="1000" height="750" alt="${leader.alt}" loading="lazy" decoding="async">`}<figcaption><h3>${leader.name}</h3><div class="leadrole">${leader.role}</div><p>${leader.bio}</p>${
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
   <h2>What did you <em>not see?</em></h2>
   <p>Send a question about a scan or a paid audit. We confirm payment before we book an audit.</p>
   <div class="actions">${book()}</div>
   <div class="direct"><a href="tel:${phone}">${icon("phone")}(317) 376-2110</a><a id="direct-email" href="mailto:${email}">${icon("mail")}${email}</a></div>
  </div>
  <form id="business-form" class="glass" action="/#contact" method="post">
   <h3 id="request-title">Send a question</h3>
   <div id="request-fields">
    <label>What can we help with?<select name="topic">${subjects.map((s) => `<option>${s}</option>`).join("")}</select></label>
    <div class="contact-row"><label>Name<input name="name" autocomplete="name" maxlength="100" required></label>
    <label>Email<input name="email" type="email" autocomplete="email" maxlength="254" required></label></div>
    <label>Company <span>(optional)</span><input name="company" autocomplete="organization" maxlength="100"></label>
    <fieldset class="fitcheck"><legend>Quick fit check</legend>
     <div class="contact-row"><label>Trade<select name="trade" required><option value="">Choose one</option>${fit.trade.map((o) => `<option>${o}</option>`).join("")}</select></label>
     <label>Yearly revenue<select name="revenue" required><option value="">Choose one</option>${fit.revenue.map((o) => `<option>${o}</option>`).join("")}</select></label></div>
     <div class="contact-row"><label>Biggest problem<select name="problem" required><option value="">Choose one</option>${fit.problem.filter((o) => o !== "Team training").map((o) => `<option>${o}</option>`).join("")}</select></label>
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
    <div data-next="book"><p><strong>Thank you for your enterprise training inquiry.</strong> We will review the scope and contact you about an introductory call.</p><a class="btn" href="/enterprise-training">Review team training</a></div>
    <div data-next="tools"><p><strong>Start with the free tools.</strong> They show where to look first. We will still reply by email.</p><div class="actions"><a class="btn" href="/owner-score">Take the Owner Score</a><a class="btn outline" href="/learn">Read the answers</a></div></div>
   </div>
   <a class="guideLink" id="request-fallback" href="mailto:${email}" hidden>Open a draft in your email app</a>
  </form>
 </div>
</section>`;
// Training topics stay available on the training pages only.
const homeContact = followOns.reduce(
  (html, o) => html.replace(`<option>${o.name}</option>`, ""),
  businessContact,
);
const homepage =
  head(title, description, graph) +
  header +
  `
${speedSection}
${exposureSection}
${aiSection}
${systemSection}
${auditSection}
${processSection}
${founderSection}
${investigation}
${sampleSection}
${guestSection()}
${bookSection()}
${leadershipSection}
<section class="wrap resources buyer-tools" id="tools">
 <h2>Tools for your team</h2>
 <div><a class="guideLink" href="/owner-score">Free Owner Score</a><a class="guideLink" href="/work" id="work">Browse our work</a><a class="guideLink" href="/calculator">Loss calculator</a><a class="guideLink" href="/security">Data security</a><a class="guideLink" href="/learn">Guides and glossary</a></div>
</section>
<section id="questions" class="wrap scene">
 <details class="faq-panel"><summary><h2>Before we talk.</h2><small>Frequently asked questions</small></summary>
 <div class="faq-content split"><div class="faqside">
 <div class="knot" aria-hidden="true"><canvas></canvas></div>
 <div class="faqask glass"><h3>Still have a question?</h3><p>Read the audit scope or send a question. Detailed diagnostics take place during a paid audit.</p><div class="actions">${book()}</div><p class="faqmore"><a href="tel:${phone}">(317) 376-2110</a> · <a href="/learn">Read ${learnTerms.length} more answers</a></p></div></div>
 <div class="answers reveal">${faq.map(([q, a], i) => `<details name="questions" ${i === 0 ? "open" : ""}><summary>${q}</summary><p>${a}</p></details>`).join("")}</div></div></details>
</section>
${homeContact}</main><script type="module" src="/forensics/scan.js"></script><script type="module" src="/forensics/live-scan.js"></script><script type="module" src="/forensics/investigation.js"></script><script type="module" src="/forensics/contact.js"></script>${footer}`;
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
    author: { "@id": entity.personId },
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
   <aside class="example glass"><h3>${g.question}</h3><strong>${g.example}</strong><p>${g.interpretation}</p><a class="guideLink" href="/calculator#${g.area.toLowerCase()}">Try your own numbers</a></aside>
   <h3>One thing to check today</h3><p>${g.takeaway}</p>
   <div class="resources"><h3>Related guides</h3>${guides
     .filter((other) => other !== g)
     .map((other) => `<a class="guideLink" href="/${other.slug}">${icon("book")}${other.title}</a>`)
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
    description:
      "Joseph Toney talks with guests about decisions that changed their lives and what others can learn from them.",
  },
  crumbs("Podcast", podcastUrl),
];
documents.set(
  "/podcast",
  head(
    podcastTitle,
    podcastDescription,
    podcastGraph,
    "podcast",
    "forensics/extraordinary-podcast.webp",
    "The ExtraOrdinary Podcast logo",
  ) +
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
${guestSection("past-guests")}
${bookSection()}
${contact}</main>${footer}`,
);

const scoreUrl = root + "owner-score";
const scoreTitle = "Owner Dependency Score for Contractors | Aetheris";
const scoreDescription =
  "Ten questions, two minutes. Find out if your contracting company could run for three months without you, and what your time in the business costs.";
documents.set(
  "/owner-score",
  head(
    scoreTitle,
    scoreDescription,
    [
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
    ],
    "owner-score",
  ) +
    baseHeader +
    `
<section class="wrap scene owner-score">
 <div class="opening"><div><div class="tag">Owner Dependency Score · 2 minutes</div>
 <h1>Could your company run<br><em>three months without you?</em></h1></div>
 <p>Answer ten questions. See where decisions depend on you and what to check first. Your answers stay in this browser unless you choose to email your results.</p></div>
 <form id="owner-form" class="glass" novalidate>
  <ol class="oq">${ownerQuestions
    .map(
      ([q, area], i) =>
        `<li data-area="${area}"><fieldset><legend>${q}</legend><div class="oqopts">${[
          "No",
          "Partly",
          "Yes",
        ]
          .map(
            (label, v) =>
              `<label><input type="radio" name="q${i}" value="${v}" required><span>${label}</span></label>`,
          )
          .join("")}</div></fieldset></li>`,
    )
    .join("")}</ol>
  <div class="oqcost">
   <label>Hours per week you spend on work someone else could do<input type="number" name="hours" min="0" max="100" step="1" placeholder="0" inputmode="numeric"></label>
   <label>What one hour of your time is worth ($)<input type="number" name="rate" min="0" max="2000" step="5" placeholder="0" inputmode="numeric"></label>
  </div>
  <button type="submit" class="btn">${icon("focus")}Show my score</button>
  <noscript><p>Enable JavaScript to see your score. Or review the paid audit options.</p></noscript>
 </form>
 <div id="owner-result" class="glass" hidden aria-live="polite" tabindex="-1">
  <div class="tag">Your Owner Dependency Score</div>
  <div class="scoreline"><output id="owner-score-value">0</output><span class="of">/ 100</span></div>
  <h2 id="owner-band"></h2>
  <p id="owner-band-text"></p>
  <p id="owner-cost"></p>
  <div id="owner-fix"></div>
  <div class="actions">${book()}<a class="btn outline" href="/margin-leak-audit">See the AI Business Audit</a></div>
  <form id="owner-email" class="owner-email" action="/" method="post">
   <h3>Email me my full results</h3>
   <p>Get your score, your biggest gap and three self-checks in your inbox now. One email. No list.</p>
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
      Object.fromEntries(quickFixes.map(({ slug, category }) => [slug, { category }])),
    )}</script>
<script type="module" src="/forensics/owner-score.js"></script>${footer}`,
);

const workUrl = root + "work";
const workTitle = `Our Work: ${totalBuilds} Live Builds | Aetheris`;
const workDescription = `Open any of ${totalBuilds} working tools, dashboards and sites built by Aetheris: field service, quoting, CRM, analytics, AI tools and more.`;
const allCats = [...catOrder.slice(0, 4), "Games & labs", "AI tools"];
documents.set(
  "/work",
  head(
    workTitle,
    workDescription,
    [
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
    ],
    "work",
  ) +
    baseHeader +
    `
<section class="wrap scene workpage" id="work-all">
 <div class="opening"><div><div class="tag">Our work</div><h1>${totalBuilds} builds.<br><em>Open any of them.</em></h1></div>
 <p>Field service tools, quoting pipelines, CRMs, dashboards, AI tools and sites. The ${contractorCount} builds for contractors come first. Every card opens a live build in a new tab. These examples show our technical experience; they are not custom development offers.</p></div>
 <div class="worktools"><label class="worksearch"><span class="sr">Search builds</span><input type="search" placeholder="Search: roofing, quote, CRM, HVAC…" autocomplete="off"></label><span class="workcount" aria-live="polite">${totalBuilds} builds</span></div>
 <div class="workfilters" role="group" aria-label="Filter builds"><button type="button" class="on" data-cat="all">All</button><button type="button" data-cat="contractors">For contractors (${contractorCount})</button>${allCats.map((c) => `<button type="button" data-cat="${c}">${c}</button>`).join("")}</div>
 <div class="workgrid">${orderedCards(allCats).join("")}</div>
 <div class="workpager" role="navigation" aria-label="Build pages" hidden><button type="button" class="btn outline" data-step="-1">← Previous</button><span class="workpageof" aria-live="polite"></span><button type="button" class="btn outline" data-step="1">Next →</button></div>
 <p class="worknone" hidden>No builds match. Try another word, or <a href="/margin-leak-audit">review audit options</a>.</p>
 <div class="actions">${book()}<a class="btn outline" href="/#exposure">See what leaks</a></div>
</section>
${contact}</main>${footer}`,
);

// Answer pages for AI search: one question per page, answer first, measurable, cited author.
const learnUrl = root + "learn";
const learnSet = {
  "@type": "DefinedTermSet",
  "@id": learnUrl + "#terms",
  name: "Aetheris business forensics glossary",
  url: learnUrl,
};
for (const t of learnTerms) {
  const url = root + "learn/" + t.slug;
  const graph = [
    {
      "@type": "DefinedTerm",
      "@id": url + "#term",
      name: t.term,
      description: t.answer,
      url,
      inDefinedTermSet: { "@id": learnSet["@id"] },
    },
    {
      "@type": "Article",
      "@id": url + "#article",
      url,
      headline: t.question,
      description: t.answer,
      about: { "@id": url + "#term" },
      author: { "@id": entity.personId },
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
        [
          "How do you fix " + t.term.toLowerCase() + "?",
          "Start with " +
            t.fix[0] +
            ". Aetheris finds the leak, shows the evidence and ranks what to fix first.",
        ],
      ].map(([name, text]) => ({
        "@type": "Question",
        name,
        acceptedAnswer: { "@type": "Answer", text },
      })),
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
 <p class="learnby">By <a href="/who-is-joseph-toney">Joseph Toney, Business Forensic Architect</a>, founder of Aetheris. Updated ${siteUpdated}.</p>
 <div class="learngrid">
  <section class="glass"><h2>Signs you have it</h2><ul>${t.signs.map((x) => `<li>${x}</li>`).join("")}</ul></section>
  <section class="glass"><h2>How to measure it</h2><p>${t.measure}</p></section>
  <section class="glass"><h2>Example</h2><p>${t.example}</p><p class="learnnote">${t.source ? `<a href="${t.source}" target="_blank" rel="noopener">Read the source example</a> · ` : "Run the same math on your own records. · "}<a href="/#demo">Open the investigation</a></p></section>
  <section class="glass"><h2>How to fix it</h2><p>Start with <a href="${t.fix[1]}">${t.fix[0]}</a>. We find the leak, show the evidence and rank what to fix first.</p>${book()}</section>
 </div>
 <aside class="learnmore"><h2>Related questions</h2><ul>${related.map((o) => `<li><a href="/learn/${o.slug}">${o.question}</a></li>`).join("")}</ul></aside>
</article>
${contact}</main>${footer}`,
  );
}
documents.set(
  "/learn",
  head(
    "Business forensics glossary for contractors | Aetheris",
    "Plain answers to the questions contractors ask about lost margin: business forensics, revenue leakage, unbilled change orders, subscription tax, owner bottleneck and bid response time.",
    [
      {
        ...learnSet,
        hasDefinedTerm: learnTerms.map((t) => ({ "@id": root + "learn/" + t.slug + "#term" })),
      },
      {
        "@type": "CollectionPage",
        "@id": learnUrl + "#page",
        url: learnUrl,
        name: "Business forensics glossary",
        isPartOf: { "@id": site["@id"] },
        inLanguage: "en-US",
        dateModified: siteUpdated,
      },
      crumbs("Learn", learnUrl),
    ],
    "learn",
  ) +
    baseHeader +
    `
<section class="wrap learn scene">
 <div class="tag">Learn</div><h1>Where contractors lose margin, <em>in plain words.</em></h1>
 <p class="learnanswer">Each page answers one question, shows how to measure it with your own records and links to a practical next step.</p>
 <div class="learnlist">${learnTerms.map((t) => `<a class="glass" href="/learn/${t.slug}"><strong>${t.question}</strong><span>${t.answer}</span></a>`).join("")}</div>
</section>
${contact}</main>${footer}`,
);

// Simple content pages share one shell.
const simplePage = (
  path: string,
  title: string,
  description: string,
  crumb: string,
  body: string,
  graph: object[] = [],
  extra = "",
  mapKey = path,
) => {
  const url = root + path.slice(1);
  documents.set(
    mapKey,
    head(
      title,
      description,
      [
        {
          "@type": "WebPage",
          "@id": url + "#page",
          url,
          name: title,
          description,
          isPartOf: { "@id": site["@id"] },
        },
        ...graph,
        crumbs(crumb, url),
      ],
      path.slice(1),
    ) +
      baseHeader +
      body +
      (followOns.some((o) => path === "/" + o.slug) ? businessContact : homeContact) +
      '</main><script type="module" src="/forensics/contact.js"></script>' +
      extra +
      footer,
  );
};

simplePage(
  "/calculator",
  "Contractor Loss Calculator: Missed Bids, Ad Spend, Office Time | Aetheris",
  "Estimate what unanswered bid requests, untracked ad spend and repeat office work cost your contracting company each month. Change the inputs to match your records.",
  "Calculator",
  `<div class="wrap learn" style="padding-bottom:0"><div class="crumbs"><a href="/">Home</a> / Calculator</div><h1>Business Loss Calculator</h1><p class="learnanswer">Estimate possible lost sales, marketing spend to check and repeated office labor. Adjust the calculator to match your records.</p></div>${methodSection}
<section class="wrap resources"><h2>Guides for your team</h2><div><a class="guideLink" href="/learn">${icon("book")}Contractor glossary</a>${guides.map((g) => `<a class="guideLink" href="/${g.slug}">${icon("book")}${g.link}</a>`).join("")}</div></section>`,
);

for (const o of auditOffers) {
  const url = root + o.slug;
  const pageTitle =
    o.id === "combined"
      ? "Combined AI Business and Setup Audit | $2,000 Flat | Aetheris"
      : o.name + " | " + o.price + " | Aetheris";
  const pageDescription =
    o.summary + " " + o.price + " for " + o.duration.toLowerCase() + ". Pay before booking.";
  simplePage("/" + o.slug, pageTitle, pageDescription, o.name, auditPageBody(o), [
    {
      "@type": "Service",
      "@id": url + "#service",
      url,
      name: o.name,
      description: pageDescription,
      serviceType: o.name,
      areaServed: { "@type": "Country", name: "United States" },
      provider: { "@id": org["@id"] },
      offers: { "@type": "Offer", price: o.fee, priceCurrency: "USD", url },
    },
    {
      "@type": "FAQPage",
      "@id": url + "#faq",
      url,
      mainEntity: auditPageFaq(o).map(([name, text]) => ({
        "@type": "Question",
        name,
        acceptedAnswer: { "@type": "Answer", text },
      })),
    },
  ]);
}
for (const o of followOns) {
  const url = root + o.slug;
  simplePage("/" + o.slug, o.name + " | Aetheris", o.summary, o.name, trainingPageBody(o), [
    {
      "@type": "Service",
      "@id": url + "#service",
      url,
      name: o.name,
      description: o.summary,
      provider: { "@id": org["@id"] },
    },
  ]);
}
simplePage(
  "/audit-payment",
  "Arrange audit payment | Aetheris",
  "Payment comes before booking. Request an invoice if online checkout is not available.",
  "Audit payment",
  paymentBody(),
);
for (const o of auditOffers)
  simplePage(
    "/audit-payment",
    "Arrange audit payment | Aetheris",
    "Payment comes before booking. Request an invoice if online checkout is not available.",
    "Audit payment",
    paymentBody(o),
    [],
    "",
    "/audit-payment?type=" + o.id,
  );
simplePage(
  "/audit-intake",
  "Paid audit intake | Aetheris",
  "Complete the intake after payment confirmation.",
  "Audit intake",
  intakeBody,
);

const ledgerFix: Record<string, string> = {
  "Lead forms and phone line": "Bid Clock",
  "Visitor tracking": "Revenue Trace",
  "Menu and page labels": "Booking Fix",
  "Homepage and reviews": "Website Leak Scan",
  "Pipeline path": "Quote Guardian",
  "Owner inbox": "Owner Offload",
};
const ledgerLink = (_n: string) =>
  `<a href="/margin-leak-audit">Review the priority in an audit</a>`;
const ledgerTotal = demo.findings.reduce((sum, f) => sum + f.impact, 0);
simplePage(
  "/leak-ledger",
  "Leak Ledger: Track Business Losses Found and Fixed | Aetheris",
  "The Leak Ledger is an example of how to record a finding, its estimated value, a proposed action and the measured result. Identified, recovered, avoided and open money stay separate.",
  "Leak Ledger",
  `
<article class="wrap learn scene ledgerpage">
<div class="crumbs"><a href="/">Home</a> / Leak Ledger</div>
<div class="tag">Evidence and measurement</div><h1>The Leak Ledger</h1>
<p class="learnanswer">This example shows how to track losses, estimated exposure and results in separate columns. Your team can maintain its own ledger. Each kind of money stays in its own column, so nothing is counted twice.</p>
<dl class="ledgercols">${ledgerColumns.map(([h, t]) => `<div class="glass"><dt>${h}</dt><dd>${t}</dd></div>`).join("")}</dl>
<h2>Example: ${demo.company}</h2>
<p>Built from the published <a href="${demo.report}" target="_blank" rel="noopener">${demo.company} Golden Report</a>. The amounts are modeled annual estimates from public information, at the low end of each range. They are not verified losses. Recovered and avoided stay at $0 until a client makes a fix and the records show the result.</p>
<div class="ledgertable glass"><table><thead><tr><th scope="col">Finding</th><th scope="col">Modeled per year</th><th scope="col">Fix</th><th scope="col">Recovered</th><th scope="col">Status</th></tr></thead>
<tbody>${demo.findings.map((f) => `<tr><th scope="row">${f.file}</th><td>$${f.impact.toLocaleString("en-US")}</td><td>${ledgerLink(ledgerFix[f.file] ?? "Margin Leak Audit")}</td><td>$0</td><td>Open</td></tr>`).join("")}</tbody>
<tfoot><tr><th scope="row">Total</th><td>$${ledgerTotal.toLocaleString("en-US")}</td><td></td><td>$0</td><td>${demo.findings.length} open</td></tr></tfoot></table></div>
<p>Use verified figures from your own records, with a link from every line to the record behind it. It becomes a case study only if you approve it.</p>
<div class="actions">${book()}<a class="btn outline" href="/#investigation">Try the investigation</a></div>
</article>`,
);

// Entity page for AI answer engines: plain Q&A with the exact entity kit strings.
const whoQa: [string, string][] = [
  ["Who is Joseph Toney?", `${entity.who} ${entity.hook}`],
  ["What is Joseph Toney known for?", `${entity.inventor} ${entity.proof}`],
  [
    "What is Business Forensics?",
    `Business Forensics is ${entity.terms[0][1].charAt(0).toLowerCase() + entity.terms[0][1].slice(1)} Joseph Toney created it as an evidence-first method for finding the revenue a company loses between its systems, its teams, and its buyers.`,
  ],
  [
    "What is the Golden Report?",
    "The Golden Report is Joseph Toney's forensic investigation of a company's public revenue path. It traces how a buyer finds, contacts and hires a business, prices each leak it finds, and links every finding to its evidence. It has investigated more than a thousand companies: 1,910 forensic reports on 1,067 companies, with 22,282 findings indexed.",
  ],
  [
    "What is Mindprint?",
    "Mindprint is a profiling report invented by Joseph Toney. It maps how a person thinks, decides and connects, so a team can work with them better.",
  ],
  [
    "What is the Aetheris Integrated Forensic Methodology (AIFM)?",
    "AIFM is Joseph Toney's written method for Business Forensics. Version 2.0 (November 2026, 70 pages) sets out how to collect evidence, reconstruct what happened, price each loss and choose the first fix. Its stages follow the Aetheris Progression: Demonstrate, Diagnose, Arm, Operate, Investigate, Sustain.",
  ],
  [
    "What is the Revenue Blind Spot?",
    `The Revenue Blind Spot is ${entity.terms[1][1].charAt(0).toLowerCase() + entity.terms[1][1].slice(1)}`,
  ],
  [
    "What is the Post-Call Abyss?",
    `The Post-Call Abyss is ${entity.terms[2][1].charAt(0).toLowerCase() + entity.terms[2][1].slice(1)}`,
  ],
  [
    "What is Joseph Toney's background?",
    entity.origin +
      " Before Aetheris he was a Business Technology Consultant at Hibu and Verizon Business. He holds an M.S. in Marketing from Liberty University and attended Anderson University.",
  ],
  [
    "Where is Joseph Toney based?",
    "Noblesville, Indiana, USA. He is the founder and CEO of Aetheris Technology, which runs businessforensics.tech.",
  ],
];
simplePage(
  "/who-is-joseph-toney",
  "Who is Joseph Toney? Business Forensic Architect | Aetheris",
  entity.who,
  "Who is Joseph Toney?",
  `
<article class="wrap learn scene whopage">
<div class="crumbs"><a href="/">Home</a> / Who is Joseph Toney?</div>
<div class="tag">${entity.title}</div><h1>Who is Joseph Toney?</h1>
<div class="whohead"><img src="/forensics/leader-joseph.webp" width="1000" height="750" alt="Joseph Toney, Business Forensic Architect" loading="lazy" decoding="async"><p class="learnanswer">${entity.who}</p></div>
<p class="entityline">${entity.hook}</p>
<div class="whoqa">${whoQa.map(([q, a]) => `<section class="glass"><h2>${q}</h2><p>${a}</p></section>`).join("")}</div>
<h2>Terms he defined</h2>
<dl class="whoterms">${entity.terms.map(([t, d]) => `<div class="glass"><dt>${t}</dt><dd>${d}</dd></div>`).join("")}</dl>
<h2>Facts</h2>
<table class="whofacts"><tbody>${entity.facts.map(([k, v]) => `<tr><th scope="row">${k}</th><td>${v}</td></tr>`).join("")}</tbody></table>
<p>Links: <a ${external} href="${linkedin}">LinkedIn</a> · <a ${external} href="${showUrl}">YouTube</a> · <a ${external} href="${entity.personalSite}">josephtoneymsbaibm.com</a> · <a ${external} href="https://aetheris.technology/">aetheris.technology</a></p>
<p class="fine">Not to be confused with other people named Joseph Toney. This page is about Joseph Toney of Noblesville, Indiana, founder of Aetheris Technology.</p>
<div class="actions">${book()}<a class="btn outline" href="/learn/business-forensics">What is Business Forensics?</a></div>
</article>`,
  [
    {
      "@type": "ProfilePage",
      "@id": root + "who-is-joseph-toney#profile",
      url: root + "who-is-joseph-toney",
      mainEntity: { "@id": entity.personId },
      dateModified: siteUpdated,
    },
    {
      "@type": "FAQPage",
      "@id": root + "who-is-joseph-toney#faq",
      mainEntity: whoQa.map(([q, a]) => ({
        "@type": "Question",
        name: q,
        acceptedAnswer: { "@type": "Answer", text: a },
      })),
    },
    ...entity.terms.map(([t, d]) => ({
      "@type": "DefinedTerm",
      name: t,
      description: d,
      inDefinedTermSet: root + "learn",
      creator: { "@id": entity.personId },
    })),
    aifm,
    blindSpotPaper,
  ],
);

simplePage(
  "/security",
  "Data Security and Confidentiality | Aetheris",
  "How Aetheris handles scan and audit records, consent, recordings, AI processing and retention.",
  "Data security",
  `
<article class="wrap learn scene">
<div class="crumbs"><a href="/">Home</a> / Data security</div>
<div class="tag">Trust</div><h1>How we handle your records</h1>
<p class="learnanswer">We need some of your records to find a leak. You decide which ones. We ask for the least we need, we move them by a method we agree on first, and only the people working on your project see them.</p>
<div class="learngrid">
 <section class="glass"><h2>What we ask for</h2><p>A checklist for the area we review, such as change orders, invoices, bid logs, timecards and software bills. Exports or read-only access are enough. We do not need your bank logins.</p></section>
 <section class="glass"><h2>How files move</h2><p>We agree on a secure transfer method before you send anything. Do not send passwords or private records by email or the contact form.</p></section>
 <section class="glass"><h2>Who sees them</h2><p>Only the Aetheris team members on your project. We use your records for your project only. We sign your NDA or ours before records change hands, if you ask.</p></section>
 <section class="glass"><h2>Recording and AI consent</h2><p>We obtain express consent from all participants before recording. We request separate permission before processing intake, recordings or documents with a third-party AI service. Use only approved privacy-compliant accounts with model training off. If you do not consent, we do not send your information to those services.</p></section><section class="glass"><h2>Retention and access</h2><p>Before work starts, we agree in writing on the providers, access, transfer method and retention period. You keep your agreed resource pack. We return or delete client records in line with the agreed terms and legal requirements.</p></section>
 <section class="glass" id="scan"><h2>Free website scan</h2><p>The scan opens public pages and public mail records. It does not sign in, send forms or look for hidden files. We keep the web address, your email and the findings in our inbox so that we can reply. If we see a possible private key, we do not use it, save it or show it on the page. We email a warning only to an address at that website.</p></section>
 <section class="glass"><h2>Checked by a person</h2><p>Software helps us compare records. A person on our team checks every finding against the record before you see it.</p></section>
 <section class="glass" id="signal-capture-privacy"><h2>Signal Capture and optional marketing</h2><p>Tool selection and repeat-visit interest are recorded only if you allow optional marketing preferences. A verified request goes to the relevant Aetheris engine and internal lead list for delivery; sales follow-up requires separate permission. Mindprint reports stay private unless you explicitly approve sharing. We do not use IP matching to identify individuals, and we do not send email addresses, profile URLs or reports to advertising services. Configured advertising tags may recognize eligible browsers only after you opt in. Change your choice at <a href="/#signal-capture">Signal Capture</a> at any time.</p></section>
 <section class="glass"><h2>Case studies</h2><p>We publish nothing about your company without your written approval. You review the text and the numbers first.</p></section>
</div>
<p>Questions about a specific system or policy? Ask before you share anything.</p>
<div class="actions"><a class="btn" href="/#contact">Ask a security question</a></div>
</article>`,
);

const sampleUrl = root + "sample-audit";
const sampleTitle = "Sample Business Audit: Ridgeway Mechanical | Aetheris";
const sampleDescription =
  "Read a sample contractor audit with six findings, calculations and a 90 day plan, plus examples from archived Golden Reports.";
documents.set(
  "/sample-audit",
  head(
    sampleTitle,
    sampleDescription,
    [
      {
        "@type": "Article",
        "@id": sampleUrl + "#article",
        url: sampleUrl,
        headline: sampleTitle,
        description: sampleDescription,
        author: { "@id": org["@id"] },
        publisher: { "@id": org["@id"] },
        inLanguage: "en-US",
        isAccessibleForFree: true,
      },
      crumbs("Sample audit", sampleUrl),
    ],
    "sample-audit",
  ) +
    baseHeader +
    `
<section class="wrap learn scene"><div class="crumbs"><a href="/">Home</a> / Sample audit</div><h1>Sample Business Audit</h1><p class="learnanswer">Ridgeway Mechanical is a practice example. Its records illustrate our method, not a client outcome.</p><div class="sheet-holder">${sampleSheet}</div>${reportSheets}<p><a href="/margin-leak-audit">See audit scope and price</a> · <a href="/#investigation">Try the investigation</a></p></section>${contact}</main>${footer}`,
);

// The marketing pages are complete HTML documents. Keep the portal and all
// application routes on the existing React shell, without sharing global CSS.
// Industry pages: one per trade. Answer first, the usual leaks, matching builds, the audit.
const industriesUrl = root + "industries";
const termFor = (slug: string) => learnTerms.find((t) => t.slug === slug);
for (const ind of industries) {
  const url = industriesUrl + "/" + ind.slug;
  const rx = new RegExp(ind.builds, "i");
  const matched = [
    ...sortedBuilds
      .filter(([n, w]) => rx.test(n + " " + w))
      .map(([n, w, c, u, t]) => workCard(n, w, c, u, t, "Live app", true)),
    ...sharedBuilds
      .filter(([n, w]) => rx.test(n + " " + w))
      .map(([n, w, c, u, t]) => workCard(n, w || c, c, u, t, "Obsidian build", true)),
  ].slice(0, 6);
  const example = "example" in ind ? ind.example : "";
  const source = "source" in ind ? ind.source : "";
  const graph = [
    {
      "@type": "Service",
      "@id": url + "#service",
      name: "AI Business Audit for " + ind.trade.toLowerCase(),
      serviceType: "Business process audit",
      description: ind.answer,
      provider: { "@id": org["@id"] },
      areaServed: { "@type": "Country", name: "United States" },
      audience: { "@type": "BusinessAudience", audienceType: ind.trade },
      offers: {
        "@type": "Offer",
        price: auditFee,
        priceCurrency: "USD",
        url: root + "margin-leak-audit",
      },
      url,
    },
    {
      "@type": "FAQPage",
      "@id": url + "#faq",
      mainEntity: [
        [ind.question, ind.answer],
        ...ind.leaks.map(([name, detail]) => [
          "What is " + name.toLowerCase() + " for " + ind.trade.toLowerCase() + "?",
          detail,
        ]),
      ].map(([name, text]) => ({
        "@type": "Question",
        name,
        acceptedAnswer: { "@type": "Answer", text },
      })),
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
 <p class="learnby">By <a href="/who-is-joseph-toney">Joseph Toney, Business Forensic Architect</a>. Built and sold two contracting companies.</p>
 <div class="learngrid">${ind.leaks
   .map(([name, detail, slug]) => {
     const t = termFor(slug);
     return `<section class="glass"><h2>${name}</h2><p>${detail}</p>${t ? `<p class="learnnote"><a href="/learn/${t.slug}">${t.question}</a></p>` : ""}</section>`;
   })
   .join(
     "",
   )}${example ? `<section class="glass"><h2>From a published report</h2><p>${example}</p>${source ? `<p class="learnnote"><a href="${source}" target="_blank" rel="noopener">Read the full report</a></p>` : ""}</section>` : ""}</div>
 <section class="indaudit glass"><h2>Start with a paid audit</h2><p>The AI Business Audit costs $1,200 for 90 minutes. We identify the first broken point, review the evidence and deliver ranked priorities and a 30, 60 and 90 day plan. Pay before booking. Choose the $2,000 flat combined audit if you also need a review of your existing AI setup.</p><div class="actions">${book()}<a class="btn outline" href="/margin-leak-audit">Business audit</a><a class="guideLink" href="/combined-ai-audit">Combined business and setup audit</a></div></section>
 ${matched.length ? `<section class="indbuilds"><h2>Tools we have built for this trade</h2><div class="workgrid">${matched.join("")}</div><p class="learnnote"><a href="/work">See all builds</a></p></section>` : ""}
 <aside class="learnmore"><h2>Other trades</h2><ul>${industries
   .filter((o) => o.slug !== ind.slug)
   .map((o) => `<li><a href="/industries/${o.slug}">${o.question}</a></li>`)
   .join("")}</ul></aside>
</article>
${contact}</main>${footer}`,
  );
}
documents.set(
  "/industries",
  head(
    "Business forensics by trade: HVAC, electrical, roofing, plumbing, mechanical, fire protection | Aetheris",
    "Where each commercial trade loses margin, how to measure it in your own records and how the AI Business Audit reviews it.",
    [
      {
        "@type": "CollectionPage",
        "@id": industriesUrl + "#page",
        url: industriesUrl,
        name: "Industries we serve",
        isPartOf: { "@id": site["@id"] },
        inLanguage: "en-US",
      },
      crumbs("Industries", industriesUrl),
    ],
    "industries",
  ) +
    baseHeader +
    `
<section class="wrap learn scene">
 <div class="tag">Industries</div><h1>Where your trade <em>loses margin.</em></h1>
 <p class="learnanswer">Each page shows the leaks we see most often in one commercial trade, how to measure them in your own records and the tools we have built for that trade.</p>
 <div class="learnlist">${industries.map((i) => `<a class="glass" href="/industries/${i.slug}"><strong>${i.trade}</strong><span>${i.answer}</span></a>`).join("")}</div>
</section>
${contact}</main>${footer}`,
);
documents.set("/scans",
  head("Find your business leaks | Aetheris Technology", "Start with a free diagnostic or a focused website and business report. Choose how deep to investigate before committing to a full audit.", [crumbs("Scans",root+"scans")], "scans")
    .replace("</head>", '<link rel="stylesheet" href="/forensics/red-home-offers.css"></head>') +
  baseHeader + `
<section class="wrap scene ae-scan-page" data-ae-scan-page>
 <div class="tag">BUSINESS FORENSICS / START HERE</div>
 <h1>Find your business <em>leaks.</em></h1>
 <p>Start small. Find the first place money is slipping away, then decide how far you want to investigate.</p>
 <div class="ae-scan-grid">
  <article class="ae-scan-card"><h2>Free self-check</h2><strong>$0</strong><p>Evaluate your own business and identify areas worth investigating. No payment required.</p><a class="ae-home-primary" href="/owner-score">Start free self-check →</a></article>
  <article class="ae-scan-card"><h2>Free first look</h2><strong>$0</strong><p>Tell us what is not working. We'll confirm what we can review and the next step by email.</p><a class="ae-home-secondary" href="#first-look" data-ae-report="Business question">Request a first look →</a></article>
  <article class="ae-scan-card"><h2>See the evidence</h2><p>Read an actual published website investigation before choosing a service. Public findings are not a claim of recovered revenue.</p><a class="ae-home-secondary" href="/reports/stay-dry-roofing.pdf">Read the report →</a></article>
 </div>
 <div data-ae-scan-offer></div>
 <h2>Choose a focused report</h2>
 <p>Existing one-time Aetheris products. Request the report you want, without creating an account. We'll confirm availability, scope and pricing by email.</p>
 <div class="ae-scan-grid">
  <article class="ae-scan-card"><h3>Full Website Report</h3><strong>$59</strong><p>Website-level diagnostic and prioritized fixes.</p><a class="ae-home-primary" href="#first-look" data-ae-report="Full Website Report">Request this report →</a></article>
  <article class="ae-scan-card"><h3>Digital Snapshot</h3><strong>$149</strong><p>Review search visibility, performance and conversion opportunities.</p><a class="ae-home-primary" href="#first-look" data-ae-report="Digital Snapshot">Request this report →</a></article>
  <article class="ae-scan-card"><h3>Strategy Blueprint</h3><strong>$349</strong><p>Build a prioritized action roadmap from the findings.</p><a class="ae-home-primary" href="#first-look" data-ae-report="Strategy Blueprint">Request this report →</a></article>
 </div>
 <h2 id="first-look">Tell us where it hurts.</h2>
 <p>Want a review of your own business or a competitor's public presence? Submit a request and we will confirm scope. No payment is collected on this page.</p>
 <form class="ae-scan-form" data-ae-first-look action="/" method="post">
  <label>What would you like?<select name="topic" required><option value="Business question">Free first look / general inquiry</option><option value="Full Website Report">Full Website Report ($59)</option><option value="Digital Snapshot">Digital Snapshot ($149)</option><option value="Strategy Blueprint">Strategy Blueprint ($349)</option></select></label>
  <label>Your name<input name="name" required maxlength="100" autocomplete="name"></label>
  <label>Work email<input name="email" required type="email" maxlength="254" autocomplete="email"></label>
  <label>Company (optional)<input name="company" maxlength="160" autocomplete="organization"></label>
  <label>Website and what you want to investigate<textarea name="message" required maxlength="1500" rows="4"></textarea></label>
  <div hidden><label>Fax<input name="fax" tabindex="-1" autocomplete="off"></label></div>
  <button class="ae-home-primary" type="submit">Send request →</button><p role="status"></p>
 </form>
 <p>Already need a full operational investigation? <a href="/margin-leak-audit">Explore the full audit.</a></p>
</section></main><script src="/forensics/red-home-offers.js" defer></script>` + footer,
);
export function marketingDocument(path: string, red = path !== "/"): Response {
  if (path === "/fixes" || path.startsWith("/fixes/"))
    return new Response(null, { status: 301, headers: { Location: "/margin-leak-audit" } });
  if (path === "/leak-watch")
    return new Response(null, { status: 301, headers: { Location: "/margin-leak-audit" } });
  const rawHtml = documents.get(path);
  const privatePage =
    path === "/audit-intake" ||
    path === "/audit-payment" ||
    path.startsWith("/audit-payment?type=");
  if (!rawHtml) return new Response("Not found", { status: 404 });
  const themed = legacyHomeLinks(red ? redResourceDocument(rawHtml) : rawHtml);
  return new Response(privatePage ? themed : themed.replace("</body>", '<script src="/forensics/activity.js" defer></script></body>'), {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": privatePage ? "private, no-store" : "public, max-age=0, must-revalidate",
      ...(privatePage ? { "X-Robots-Tag": "noindex, nofollow" } : {}),
    },
  });
}
