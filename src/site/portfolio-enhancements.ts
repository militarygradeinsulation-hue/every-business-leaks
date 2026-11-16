import { MINDPRINT_PORTFOLIO_EXAMPLES } from "@/site/mindprint-portfolio-data";

/**
 * Portfolio additions based on the companion Joseph Toney resume and build catalog.
 * Keep this content separate from the original large imported HTML file.
 */
export type PortfolioBuild = {
  title: string;
  description: string;
  url: string;
  image: string;
};

const escapeHtml = (text: string): string =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");

const isSafeLink = (value: string): boolean => /^https:\/\/[a-z0-9.-]+(?:\/|$)/i.test(value);

const priorityBuilds = [
  "Aetheris Technology", "Forensic Marketing", "LeadPulse", "FrictionMap",
  "HVAC FieldPro", "AetherDispatch", "Performance Command Dashboard",
  "Governance Control Dashboard", "Aetheris Jobsite", "WorkflowWeaver",
  "Halo Logistics", "EmberQuote", "FieldLine AI", "Obsidian Intel",
  "CloudMemory Vault", "YourBrain Knowledge Engine", "Aetheris Forge AI Builder",
  "Intro Relay", "AetherFlow", "ApexShield", "Transition Guardian",
  "Aetheris Filament", "FieldLine Scheduling", "Deficiency Tracker",
  "Operating Framework Builder", "The Monolith", "AskCrawl",
  "ContentGap Analyzer", "CreatorSignal", "MCP Console",
];

export function sortForPresentation(builds: PortfolioBuild[]): PortfolioBuild[] {
  const rank = new Map(priorityBuilds.map((name, index) => [name, index]));
  return builds.map((build, index) => ({ build, index }))
    .sort((a, b) => (rank.get(a.build.title) ?? 1000) - (rank.get(b.build.title) ?? 1000) || a.index - b.index)
    .map(({ build }) => build);
}

function buildTile(build: PortfolioBuild, number: number, duplicate: boolean): string {
  const title = escapeHtml(build.title);
  const description = escapeHtml(build.description);
  const url = isSafeLink(build.url) ? escapeHtml(build.url) : "#build-gallery";
  const image = isSafeLink(build.image) ? escapeHtml(build.image) : "";
  const initials = escapeHtml(build.title.split(/\s+/).slice(0, 2).map(word => word[0] || "").join(""));
  const presentation = duplicate ? ' tabindex="-1"' : "";
  return `<a class="build-reel-card" href="${url}" target="_blank" rel="noopener noreferrer"${presentation}>
    <span class="build-reel-shot">
      <span class="build-reel-monogram" aria-hidden="true">${initials}</span>
      ${image ? `<img src="${image}" alt="" loading="lazy" decoding="async" width="640" height="400">` : ""}
      <span class="build-reel-number" aria-hidden="true">${String(number).padStart(2,"0")}</span>
    </span>
    <span class="build-reel-copy"><strong>${title}</strong><span>${description}</span></span>
    <span class="build-reel-arrow" aria-hidden="true">↗</span>
  </a>`;
}

function buildLane(builds: PortfolioBuild[], label: string, reverse: boolean, start: number): string {
  const cards = builds.map((build, i) => buildTile(build, start + i, false)).join("\n");
  const clone = builds.map((build, i) => buildTile(build, start + i, true)).join("\n");
  return `<div class="build-reel-lane${reverse ? " reverse" : ""}" tabindex="0" aria-label="${label}. On a phone, swipe to view more projects.">
    <div class="build-reel-track">
      <div class="build-reel-set">${cards}</div>
      <div class="build-reel-set" aria-hidden="true" inert>${clone}</div>
    </div>
  </div>`;
}

function renderBuildGallery(builds: PortfolioBuild[]): string {
  const ordered = sortForPresentation(builds);
  // Keep every working build link in semantic HTML for accessibility and
  // no-JavaScript browsers. The React WebGL carousel mounts above this list.
  const cards = ordered.map((build, index) => buildTile(build, index + 1, false)).join("\n");
  return `<section class="build-gallery" id="build-gallery" aria-labelledby="build-gallery-title">
    <header class="build-gallery-head">
      <div><p class="portfolio-kicker">THE BUILD LIBRARY / ${builds.length} REAL SYSTEMS</p>
        <h2 id="build-gallery-title">We find it. <span>We fix it.</span></h2>
      </div>
      <p>We do more than identify problems. Explore the working tools and systems we have built to solve them.</p>
    </header>
    <div id="systems-motion-carousel" class="portfolio-carousel-mount" aria-label="Interactive portfolio projects"></div>
    <div class="build-library-fallback" aria-label="Systems gallery fallback: all ${builds.length} builds">
      <p class="build-library-fallback-note">Explore the builds. Swipe sideways to see all ${builds.length} systems.</p>
      <div class="build-library-fallback-track">${cards}</div>
    </div>
    <div class="build-gallery-foot">
      <span>Browse ${builds.length} systems. Drag, swipe, or use the arrows. Select a project to see it.</span>
      <a href="https://huggable-images-hub.lovable.app/" target="_blank" rel="noopener noreferrer">View the original build library ↗</a>
    </div>
  </section>`;
}

function renderMindprintWork(): string {
  const cards = MINDPRINT_PORTFOLIO_EXAMPLES.map(person =>
    `<a class="mindprint-fallback-card" href="${escapeHtml(person.portfolioHref)}" aria-label="View ${escapeHtml(person.name)} full live Mindprint Intel Report">
      <img src="${escapeHtml(person.src)}" alt="${escapeHtml(person.name)}" loading="lazy" decoding="async" referrerpolicy="no-referrer">
      <span><strong>${escapeHtml(person.name)}</strong><small>View full live Mindprint ↗</small></span>
    </a>`
  ).join("\n");
  return `<section class="work mindprint-work" id="work" data-state="3" data-x="0" aria-labelledby="work-h">
    <div class="work-head scene-lite">
      <p class="mindprint-kicker">MINDPRINT / THE PEOPLE BEHIND THE BUSINESS</p>
      <h2 class="big" id="work-h"><span class="l"><span>Walk in</span></span><span class="l"><span class="red">knowing.</span></span></h2>
      <p class="lede">People affect results. Mindprint reviews available evidence about communication and decisions. Open four saved examples to see the sources and limits. These are informed hypotheses, not private knowledge.</p>
    </div>
    <div id="mindprint-examples-mount" class="mindprint-examples-mount" aria-label="Open the four original Mindprint Intel Reports"></div>
    <div class="mindprint-work-fallback" aria-label="Four complete Mindprint Intel Reports">${cards}</div>
    <p class="mindprint-disclaimer">Original owner-approved public Intel Reports. Open each report to review its own evidence, source coverage, and limitations. These are not endorsements.</p>
  </section>`;
}


type ServicePackage = {
  step: string;
  name: string;
  service: string;
  price: string;
  description: string;
  result: string;
};

const servicePackages: ServicePackage[] = [
  {
    step: "01",
    name: "Find It.",
    service: "Business Forensic Assessment",
    price: "$2,500–$7,500",
    description: "We investigate where your business loses time, money, and opportunities. You get the evidence, an estimate of the impact, and a clear plan.",
    result: "Evidence + action plan",
  },
  {
    step: "02",
    name: "Fix It.",
    service: "Proof-of-Value Pilot",
    price: "$10,000–$25,000",
    description: "We build one working solution, test it in your business, and measure what changes before you make a larger commitment.",
    result: "One working, tested solution",
  },
  {
    step: "03",
    name: "Scale It.",
    service: "Full Implementation",
    price: "$25,000–$75,000+",
    description: "We expand proven solutions, connect your systems, improve workflows, and prepare your team to use what we build.",
    result: "Connected systems + team handoff",
  },
];

/** Three CEO choices, followed by one optional support plan and a free proof CTA. */
function renderServicesPricing(): string {
  const cards = servicePackages.map((item) => [
    '<article class="service-choice">',
    '<div class="service-choice-top"><span class="service-choice-step">' + escapeHtml(item.step) + ' / ' + escapeHtml(item.name) + '</span><span class="service-choice-arrow" aria-hidden="true">↗</span></div>',
    '<h3>' + escapeHtml(item.name) + '</h3>',
    '<p class="service-choice-name">' + escapeHtml(item.service) + '</p>',
    '<p class="service-choice-price">' + escapeHtml(item.price) + '</p>',
    '<p class="service-choice-description">' + escapeHtml(item.description) + '</p>',
    '<p class="service-choice-result">' + escapeHtml(item.result) + '</p>',
    '</article>',
  ].join("")).join("\n");
  return [
    '<section class="service-pricing" id="pricing" aria-labelledby="pricing-h">',
    '<div class="service-pricing-shell">',
    '<div class="service-pricing-head">',
    '<p class="portfolio-kicker">AETHERIS / SERVICES & PRICING</p>',
    '<h2 id="pricing-h">Find It. <span>Fix It.</span> Scale It.</h2>',
    '<p>Every business leaks money. We find where, show you the evidence, and build the fix. <strong>You choose what happens next.</strong></p>',
    '</div>',
    '<div id="pricing-tiles-mount" class="pricing-tiles-mount" aria-label="Interactive 3D pricing tiles"></div>',
    '<div class="service-choice-grid" aria-label="Three ways to work with Aetheris">' + cards + '</div>',
    '<div class="service-support">',
    '<div><span class="service-support-label">OPTIONAL / ONGOING SUPPORT</span><h3>Keep It Running.</h3><p>Ongoing Intelligence &amp; Optimization</p><p class="service-support-detail">Monitoring, support, maintenance, and continuous improvements.</p></div>',
    '<p class="service-support-price">$1,500–$5,000<span>/month</span></p>',
    '</div>',
    '<div class="service-proof">',
    '<div>',
    '<span class="service-proof-kicker">START WITH PROOF / FREE</span>',
    '<h3>Show me my business.</h3>',
    "<p>I'll show you what I've found about your business. You verify it. If you're not impressed, we stop there.</p>",
    '<strong>No pitch. Just proof.</strong>',
    '</div>',
    '<a class="service-proof-cta" href="https://cal.com/aetheristechnology/dean-network-meeting" target="_blank" rel="noopener noreferrer">Show Me My Business <span aria-hidden="true">↗</span></a>',
    '</div>',
    '<p class="service-pricing-terms">Prices depend on scope. You can start with any option. Savings are estimates, not guarantees. Software, API use, third-party fees, and work outside the agreed scope are quoted separately.</p>',
    '</div>',
    '</section>',
  ].join("\n");
}


/** A concise proof card lets the visitor inspect real source material first. */
function renderProofPreview(): string {
  const example = goldenReports[0]!;
  return `<section class="proof-preview" id="proof" aria-labelledby="proof-h">
    <div class="proof-preview-shell">
      <div class="proof-preview-copy">
        <p class="portfolio-kicker">THE EVIDENCE / BEFORE THE PITCH</p>
        <h2 id="proof-h">See the evidence.<span> Then decide.</span></h2>
        <p>We start with the facts. We check what is not working, estimate what it may cost, and show you what to fix first.</p>
        <p class="proof-preview-note">Here is one original investigation. Review the source and decide what the findings mean.</p>
        <a class="proof-preview-link" href="${escapeHtml(example.href)}" target="_blank" rel="noopener noreferrer" type="application/pdf">Read a sample report <span aria-hidden="true">↗</span></a>
      </div>
      <a class="proof-preview-report" href="${escapeHtml(example.href)}" target="_blank" rel="noopener noreferrer" type="application/pdf" aria-label="Open ${escapeHtml(example.company)} original ${example.pages}-page Golden Report">
        <img src="${escapeHtml(example.cover)}" width="595" height="842" loading="lazy" alt="Original cover of the ${escapeHtml(example.company)} Golden Report">
        <span><strong>${escapeHtml(example.company)}</strong><small>${example.pages} pages · Original source PDF</small><small>Financial estimates are not verified losses.</small></span>
      </a>
    </div>
  </section>`;
}


/** Simple questions explain Aetheris before visitors choose a paid service. */
function renderThreeBusinessQuestions(): string {
  return [
    '<section class="business-questions" id="questions" aria-labelledby="questions-title">',
    '<div class="business-questions-inner">',
    '<div class="business-questions-heading">',
    '<p class="portfolio-kicker">THREE QUESTIONS / HOW WE FIND THE FRICTION</p>',
    '<h2 id="questions-title">Three questions.<span> A clearer picture.</span></h2>',
    '<p>Most business owners know their numbers. Few know what happens between them.</p>',
    '</div>',
    '<div class="business-questions-grid" aria-label="Three questions about your business">',
    '<article class="business-question-card"><span class="business-question-number" aria-hidden="true">01</span><h3>How long does it take to turn a lead into a paying customer?</h3><p>Slow replies and missed follow-ups can cost sales.</p><span class="business-question-topic">SALES</span></article>',
    '<article class="business-question-card"><span class="business-question-number" aria-hidden="true">02</span><h3>Where do your customers come from?</h3><p>See which marketing channels bring business and where money may be wasted.</p><span class="business-question-topic">MARKETING</span></article>',
    '<article class="business-question-card"><span class="business-question-number" aria-hidden="true">03</span><h3>What systems do you use to manage your business?</h3><p>Find repeated work, disconnected tools, and processes that slow your team down.</p><span class="business-question-topic">OPERATIONS</span></article>',
    '</div>',
    '<div class="business-questions-bottom">',
    '<div><h3>Your answers tell me where to look.</h3><p>I follow the work from the first lead to the final payment. I check the evidence, find the cause, and show you what to fix first.</p><strong>That is business forensics. That is what Aetheris does.</strong></div>',
    '<a class="business-questions-link" href="#pricing">See your choices <span aria-hidden="true">↗</span></a>',
    '</div>',
    '</div>',
    '</section>',
  ].join("\n");
}

/** Keep original animated sections; change only their position in the reading flow. */
function executiveSectionOrder(original: string): string {
  const order = ["pricing", "reports", "work", "build-gallery", "sim", "experience"] as const;
  const extracted: string[] = [];
  let body = original;
  for (const id of order) {
    const pattern = new RegExp('<section\\b[^>]*\\bid="' + id + '"[^>]*>[\\s\\S]*?<\\/section>');
    const match = body.match(pattern);
    if (!match) return original;
    extracted.push(match[0]);
    body = body.replace(match[0], "");
  }
  const marquee = body.match(/<section class="marq"[\s\S]*?<\/section>/)?.[0];
  const fix = body.match(/<section class="scene tall" id="fix"[\s\S]*?<\/section>/)?.[0];
  if (!marquee || !fix) return original;
  body = body.replace(marquee, "");
  return body.replace(fix, fix + "\n" + [
    renderProofPreview(), renderThreeBusinessQuestions(), extracted[0], extracted[1], extracted[2],
    extracted[3], extracted[4], marquee, extracted[5],
  ].join("\n"));
}

function renderExperience(): string {
  return `<section class="portfolio-experience" id="experience" aria-labelledby="portfolio-experience-title">
    <div class="portfolio-experience-head">
      <div><p class="portfolio-kicker">EXPERIENCE / REAL OPERATIONS</p>
        <h2 id="portfolio-experience-title">Built it. Led it.<span> Fixed it.</span></h2>
      </div>
      <p>I have run businesses, managed teams, and built software. I use that experience to understand the problem before I build a solution.</p>
    </div>
    <div class="portfolio-roles" aria-label="Relevant experience">
      <article><span>01 / BUSINESS OWNER</span><h3>Owned the outcome</h3><p>Built and exited two construction companies. Managed people, payroll, customers, and deadlines.</p></article>
      <article><span>02 / OPERATIONS & SYSTEMS</span><h3>Found the friction</h3><p>Worked across sales, manufacturing, and delivery. Reviewed broken handoffs, unused workflows, and slow processes.</p></article>
      <article><span>03 / LEADERSHIP & TECHNOLOGY</span><h3>Built the fix</h3><p>Led Marines in Iraq and built business software. I focus on practical systems people can use.</p></article>
    </div>
    <div class="portfolio-credentials">
      <p><strong>Background</strong> U.S. Marine veteran. M.S. Marketing. B.A. Psychology and Communication. AI and business systems development.</p>
      <a href="https://huggable-images-hub.lovable.app/" target="_blank" rel="noopener noreferrer">Full background and work ↗</a>
    </div>
  </section>`;
}

const sectionLinks = [
  ["The Leak", "#leak"],
  ["Proof", "#proof"],
  ["Services", "#pricing"],
  ["Reports", "#reports"],
  ["Mindprint", "#work"],
  ["Builds", "#build-gallery"],
  ["About", "#about"],
] as const;

/**
 * Rebuild only the navigation header, reusing the source brand and booking link.
 * Native anchor links work without JavaScript, and both menus point to real IDs.
 */
function renderNavigation(original: string): string {
  const currentHeader = original.match(/<header class="nav">[\s\S]*?<\/header>/)?.[0];
  if (!currentHeader) return original;

  const brand = '<a class="mark" href="#top" aria-label="Aetheris Technology home">AETHERIS TECHNOLOGY</a>';
  const booking = currentHeader.match(/<a class="navcta"[^>]*>[\s\S]*?<\/a>/)?.[0];
  if (!booking) return original;

  const items = sectionLinks
    .map(([label, hash]) => `<a href="${hash}">${label}</a>`)
    .join("");

  const header = `<header class="nav">
    ${brand}
    <nav class="desktop-nav" aria-label="Primary navigation">${items}</nav>
    <div class="nav-actions">
      <a class="nav-portal" href="/portal">Portal Login</a>
      ${booking}
      <details class="mobile-nav">
        <summary aria-label="Open site menu">
          <span class="nav-open-icon" aria-hidden="true">☰</span>
          <span class="nav-close-icon" aria-hidden="true">×</span>
        </summary>
        <nav aria-label="Mobile navigation">${items}<a class="nav-portal-mobile" href="/portal">Portal Login</a></nav>
      </details>
    </div>
  </header>`;

  return original.replace(currentHeader, header);
}

type GoldenReport = {
  slug: string;
  company: string;
  subject: string;
  exposure: string;
  pages: number;
  href: string;
  cover: string;
  area: string;
  findings: string;
  group: "featured" | "archive";
};

/**
 * Only PDFs confirmed in the source Mindprint repository:
 * militarygradeinsulation-hue/mindsteal/public/golden-reports.
 * Cards open those exact files, not recreated text/HTML editions.
 */
// Byte-identical original PDFs and covers are archived in this site at /public/golden-reports/.
// Serve them from the same origin to avoid dependencies on third-party hosting.
// Source identity does not imply independent verification of financial claims.
const ORIGINAL_PDFS = "/golden-reports/";
export const goldenReports: GoldenReport[] = [
  { slug: "stay-dry-roofing", company: "Stay Dry Roofing", subject: "Residential and commercial roofing", exposure: "$865K – $1.86M", pages: 21, href: ORIGINAL_PDFS + "stay-dry-roofing.pdf", cover: ORIGINAL_PDFS + "stay-dry-roofing-cover.jpg", area: "Roofing", findings: "12 priced leaks · Grade B", group: "archive" },
  { slug: "degrandis-consulting", company: "Degrandis Consulting", subject: "Prepared for Joe Degrandis", exposure: "$378K – $469K", pages: 22, href: ORIGINAL_PDFS + "joe-degrandis.pdf", cover: ORIGINAL_PDFS + "joe-degrandis-cover.jpg", area: "Professional Services", findings: "13 priced leaks · Grade F", group: "archive" },
  { slug: "gpd-group", company: "GPD Group", subject: "Prepared for Joe Ciuni", exposure: "$333K – $437K", pages: 24, href: ORIGINAL_PDFS + "joe-ciuni.pdf", cover: ORIGINAL_PDFS + "joe-ciuni-cover.jpg", area: "Architecture / Engineering", findings: "12 priced leaks · Grade C", group: "archive" },
  { slug: "hamida-architects", company: "Hamida Architects", subject: "Architecture", exposure: "$218K – $354K", pages: 71, href: ORIGINAL_PDFS + "hamida-architects.pdf", cover: ORIGINAL_PDFS + "hamida-architects-cover.jpg", area: "Architecture", findings: "Complete forensic file", group: "archive" },
];

/** Direct browser-native PDF links with the actual original report covers. */
export function GoldenReportBook(report: GoldenReport, index: number): string {
  const href = escapeHtml(report.href);
  return `<article class="golden-book-item">
    <a class="golden-book-link" href="${href}" target="_blank" rel="noopener noreferrer" type="application/pdf" aria-label="Open original ${escapeHtml(report.pages.toString())}-page PDF for ${escapeHtml(report.company)}">
      <span class="golden-book-visual">
        <img src="${escapeHtml(report.cover)}" alt="Original Golden Report cover for ${escapeHtml(report.company)}" width="595" height="842" loading="lazy">
      </span>
      <span class="golden-book-title-for-viewer" hidden><h3>${escapeHtml(report.company)}</h3></span>
    </a>
    <div class="golden-book-info">
      <span class="golden-book-index">ORIGINAL GOLDEN REPORT / ${String(index + 1).padStart(2, "0")} · ${escapeHtml(report.area)}</span>
      <h3>${escapeHtml(report.company)}</h3>
      <p>${escapeHtml(report.subject)}</p>
      <div class="golden-book-exposure"><span>Modeled annual exposure · not verified loss</span><strong>${escapeHtml(report.exposure)}</strong></div>
      <p class="golden-book-evidence">Source: original saved PDF. The financial figures are estimates, not audited losses or verified savings.</p>
      <div class="golden-report-actions">
        <a class="golden-book-read" href="${href}" target="_blank" rel="noopener noreferrer" type="application/pdf">Open original PDF <span aria-hidden="true">↗</span></a>
        <a class="golden-book-download" href="${href}" download="${escapeHtml(report.slug)}-golden-report.pdf" type="application/pdf">Download PDF ↓</a>
      </div>
      <span class="golden-book-pages">${report.pages} pages · Original PDF</span>
    </div>
  </article>`;
}

function renderGoldenReportGrid(reports: GoldenReport[], offset: number): string {
  return `<div class="golden-book-grid">${reports.map((report, i) => GoldenReportBook(report, offset + i)).join("\n")}</div>`;
}

function renderArchivedGoldenReports(): string {
  return `<section class="cases" id="reports" aria-labelledby="cases-h">
    <div class="sec">
      <h2 class="big" id="cases-h"><span class="l"><span>Original</span></span><span class="l"><span class="red">Golden Reports.</span></span></h2>
      <p class="lede">See what a business investigation can uncover. Open the original reports to review the findings, sources, and assumptions. Estimated losses are not verified losses.</p>
    </div>
    <div id="golden-archive-flow" class="portfolio-report-flow-mount" aria-label="Original Golden Report PDF carousel"></div>
    <div class="golden-report-fallback" aria-label="Four original Golden Report PDFs">
      ${renderGoldenReportGrid(goldenReports, 0)}
    </div>
    <p class="golden-book-notice">Every annual exposure figure is a model estimate, not an independently verified loss or confirmed recovery. These original source PDFs are preserved without edits. Read the evidence and assumptions before relying on a figure.</p>
  </section>`;
}


const LOVABLE_PROFILE_URL = "https://lovable.dev/@theonlyarchitect";

/** One linked banner replaces the previous collection of Lovable images. */
function renderLovablePartnerSpotlight(): string {
  const href = LOVABLE_PROFILE_URL;
  const linkProps = 'href="' + href + '" target="_blank" rel="noopener noreferrer"';
  return `<aside class="lovable-partner-spotlight" aria-label="Lovable Expert Partner 2026">
    <a class="lovable-partner-banner" ${linkProps} aria-label="Hire Aetheris Technology: view our Lovable Expert Partner 2026 profile">
      <img src="/partner/lovable-expert-aetheris-banner.svg" width="2508" height="627" alt="Lovable Expert Partner ’26. Hire Aetheris Technology. QR code opens the Aetheris Lovable profile." loading="eager" decoding="async" fetchpriority="high">
    </a>
    <a class="lovable-partner-mobile" ${linkProps} aria-label="Hire Aetheris Technology: view the Lovable profile">
      <span class="lovable-mobile-heading"><span>Lovable <b>Expert</b></span><strong>Partner ’26</strong></span>
      <span class="lovable-mobile-hire">Hire Aetheris Technology</span>
      <img src="/partner/lovable-profile-qr.svg" width="160" height="160" alt="QR code for the Aetheris Technology Lovable profile" loading="eager" decoding="async">
    </a>
  </aside>`;
}

/** Compose the page on both server and client so the original HTML stays intact. */
export function enhancePortfolioPage(original: string, builds: PortfolioBuild[], simulator: string, chrome: string): string {
  if (!original.includes('<section class="cases"') || !original.includes('<section class="about"')) {
    return original;
  }
  const composed = renderNavigation(original)
    .replace('<span>AETHERIS TECHNOLOGY</span></div>', '<span>AETHERIS TECHNOLOGY</span><b id="introN">000</b></div>')
    .replace('<header class="nav">', `${chrome}\n<header class="nav">`)
    .replace(/<section class="work" id="work"[\s\S]*?<\/section>/, `${simulator}\n${renderMindprintWork()}`)
    .replace(/<section class="cases" id="reports"[\s\S]*?<\/section>/, `${renderBuildGallery(builds)}\n${renderArchivedGoldenReports()}\n${renderServicesPricing()}`)
    .replace('<section class="about"', `${renderExperience()}\n  <section class="about"`)
    .replace('Veteran-owned business research, forensics, and intelligence systems. We find where companies lose time, leads, and revenue, then build the fix.', 'We find where your business loses money, show you the evidence, and build the fix.')
    .replaceAll('Book your fifteen minutes', 'Show Me My Business')
    .replace('href="#work">See the work</a>', 'href="#proof">See the Evidence</a>')
    .replace('It drains out through follow-ups nobody sends, workflows nobody runs, and handoffs nobody owns. You rarely see it on one report.', 'Missed leads. Slow handoffs. Work no one owns. Small problems add up. Most companies cannot see the full cost.')
    .replace('I follow the work itself: every handoff, record, and reply. Evidence before opinion, the ground truth before any tool. Twenty years of jobsites, enterprise accounts, and a deployment to Iraq taught me where to look.', 'I check the records, follow the work, and identify the cause. You see the evidence before we discuss a solution.')
    .replace('Fifteen minutes. You describe the work that keeps stalling. I tell you where I’d look first and what fixing it is likely worth. No software pitch.', 'Show me the part of your business that is not working. I will explain what the available evidence suggests and where I would look first. No software pitch.')
    .replace('<li><b>You send one line.</b> What keeps breaking.</li><li><b>We talk 15 minutes.</b> I trace the cause.</li><li><b>You leave with a first fix.</b> Hire me or not.</li>', '<li><b>Tell me the problem.</b> One sentence is enough.</li><li><b>Review the evidence.</b> We identify what needs a closer look.</li><li><b>Choose what comes next.</b> Stop there or explore a solution.</li>')
    .replaceAll('<b>Top 10%</b><span>of Lovable builders</span>', '<b>3</b><span>clear ways to work with Aetheris</span>');
  return executiveSectionOrder(composed.replace("<main>", "<main>\n" + renderLovablePartnerSpotlight()));
}
