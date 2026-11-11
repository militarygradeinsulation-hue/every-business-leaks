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

function sortForPresentation(builds: PortfolioBuild[]): PortfolioBuild[] {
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
  const rows: [PortfolioBuild[], PortfolioBuild[]] = [
    ordered.filter((_, index) => index % 2 === 0),
    ordered.filter((_, index) => index % 2 === 1),
  ];
  return `<section class="build-gallery" id="build-gallery" aria-labelledby="build-gallery-title">
    <header class="build-gallery-head">
      <div><p class="portfolio-kicker">THE BUILD LIBRARY / ${builds.length} PROJECTS</p>
        <h2 id="build-gallery-title">Systems <span>in motion.</span></h2>
      </div>
      <p>AI tools. Business operations. Revenue systems. Field software. Creative platforms. Each project links to its own build.</p>
    </header>
    <div class="build-reel-rows">
      ${buildLane(rows[0], "Build library, first row", false, 1)}
      ${buildLane(rows[1], "Build library, second row", true, rows[0].length + 1)}
    </div>
    <div class="build-gallery-foot">
      <span>Move over a build to pause. On mobile, swipe through the projects.</span>
      <a href="https://huggable-images-hub.lovable.app/" target="_blank" rel="noopener noreferrer">View the full build library ↗</a>
    </div>
  </section>`;
}

function renderExperience(): string {
  return `<section class="portfolio-experience" id="experience" aria-labelledby="portfolio-experience-title">
    <div class="portfolio-experience-head">
      <div><p class="portfolio-kicker">EXPERIENCE / REAL OPERATIONS</p>
        <h2 id="portfolio-experience-title">Built it. Led it.<br><span>Fixed it.</span></h2>
      </div>
      <p>I have managed crews, customers, cash flow, and complex systems. I know what happens when a process fails. I use that experience to find the cause and build a working fix.</p>
    </div>
    <div class="portfolio-proof" aria-label="Selected business results">
      <div><strong>$2.3M</strong><span>Approximate revenue of the first construction business</span></div>
      <div><strong>$3M+</strong><span>Revenue passed by the second construction business</span></div>
      <div><strong>957</strong><span>Duplicate company records found in one CRM audit</span></div>
      <div><strong>22 → 3</strong><span>Business days for a targeted rendering workflow after redesign</span></div>
    </div>
    <div class="portfolio-roles" aria-label="Career experience">
      <article><span>01 / FOUNDER & ARCHITECT</span><h3>Aetheris Technology</h3><p>Built more than 300 AI and business systems. Work includes CRM, business diagnostics, automation, knowledge tools, and executive reporting.</p></article>
      <article><span>02 / OPERATIONS</span><h3>Manufacturing & logistics</h3><p>Connected sales, design, technology, and field workflows. One audit found 87 inactive workflows out of 157. A rendering redesign also reduced labor from up to 26 hours to as little as 3.</p></article>
      <article><span>03 / BUSINESS OWNERSHIP</span><h3>Two construction companies</h3><p>Built and exited two companies. Owned estimating, payroll, crews, scheduling, customer service, and delivery. Used the first company’s lessons to grow the second faster.</p></article>
      <article><span>04 / CUSTOMER SYSTEMS</span><h3>Hibu</h3><p>Advised more than 100 small and midsize businesses. Linked marketing activity with lead response, customer follow-up, and revenue results.</p></article>
      <article><span>05 / ENTERPRISE</span><h3>Verizon Business</h3><p>Worked with business accounts, CRM records, and technical teams. Connected client needs with solutions and coordinated the work across departments.</p></article>
      <article><span>06 / LEADERSHIP</span><h3>United States Marine Corps</h3><p>Served from 2006 to 2012 and deployed to Iraq. Worked in a unit of about 200 Marines, with responsibilities for readiness, training, communication, and execution.</p></article>
    </div>
    <div class="portfolio-credentials">
      <p><strong>Education and technical training</strong> M.S. Marketing, Liberty University. B.A. Psychology and Communication, Anderson University. Additional training includes IBM, Harvard, Google, and HubSpot.</p>
      <a href="https://huggable-images-hub.lovable.app/" target="_blank" rel="noopener noreferrer">Explore the full resume ↗</a>
    </div>
  </section>`;
}

const sectionLinks = [
  ["The leak", "#leak"],
  ["The fix", "#fix"],
  ["Simulator", "#sim"],
  ["Work", "#work"],
  ["Builds", "#build-gallery"],
  ["Reports", "#reports"],
  ["Experience", "#experience"],
  ["About", "#about"],
] as const;

/**
 * Rebuild only the navigation header, reusing the source brand and booking link.
 * Native anchor links work without JavaScript, and both menus point to real IDs.
 */
function renderNavigation(original: string): string {
  const currentHeader = original.match(/<header class="nav">[\s\S]*?<\/header>/)?.[0];
  if (!currentHeader) return original;

  const brand = currentHeader.match(/<a class="mark"[^>]*>[\s\S]*?<\/a>/)?.[0];
  const booking = currentHeader.match(/<a class="navcta"[^>]*>[\s\S]*?<\/a>/)?.[0];
  if (!brand || !booking) return original;

  const items = sectionLinks
    .map(([label, hash]) => `<a href="${hash}">${label}</a>`)
    .join("");

  const header = `<header class="nav">
    ${brand}
    <nav class="desktop-nav" aria-label="Primary navigation">${items}</nav>
    <div class="nav-actions">
      ${booking}
      <details class="mobile-nav">
        <summary aria-label="Open site menu">
          <span class="nav-open-icon" aria-hidden="true">☰</span>
          <span class="nav-close-icon" aria-hidden="true">×</span>
        </summary>
        <nav aria-label="Mobile navigation">${items}</nav>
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
  cover?: string;
  area?: string;
  findings?: string;
  pdf?: string;
};

const goldenReports: GoldenReport[] = [
  { slug: "shamrock-companies", company: "Shamrock Companies", subject: "Tim Berry", exposure: "$1.51M – $2.12M", pages: 79, href: "/reports/shamrock-companies.html", cover: "/covers/shamrock-companies.svg", area: "Marketing / Services", findings: "Service presentation, messaging, and conversion friction" },
  { slug: "tcc-rocks", company: "TCC", subject: "Retail Operations", exposure: "$371K – $626K", pages: 74, href: "/reports/tcc-rocks.html", cover: "/covers/tcc-rocks.svg", area: "Wireless Retail", findings: "Duplicated promotions, visibility, and conversion paths" },
  { slug: "1795-group", company: "1795 Group", subject: "Tim Jordan", exposure: "$375K – $791K", pages: 66, href: "/reports/1795-group.html", cover: "/covers/1795-group.svg", area: "Consulting / Professional Services", findings: "Unclear service offer, lead capture, and performance tracking" },
  { slug: "stay-dry-roofing", company: "Stay Dry Roofing", subject: "Residential and commercial roofing", exposure: "$865K – $1.86M", pages: 21, href: "/_blob/fd6ee1880889a7e24bacf21130af2038", pdf: "/_blob/fd6ee1880889a7e24bacf21130af2038" },
  { slug: "degrandis-consulting", company: "DeGrandis Consulting", subject: "Joe Degrandis", exposure: "$378K – $469K", pages: 22, href: "/_blob/c8a0533e78fcadbec836bff7fa77a778", pdf: "/_blob/c8a0533e78fcadbec836bff7fa77a778" },
  { slug: "gpd-group", company: "GPD Group", subject: "Joe Ciuni", exposure: "$333K – $437K", pages: 24, href: "/_blob/f1bb7c985222a9e8dcb9ee0e55cb09c4", pdf: "/_blob/f1bb7c985222a9e8dcb9ee0e55cb09c4" },
  { slug: "hamida-architects", company: "Hamida Architects", subject: "Architecture", exposure: "$218K – $354K", pages: 71, href: "/_blob/e5c04edd7abe61cacb7cef3e8c6ce04d", pdf: "/_blob/e5c04edd7abe61cacb7cef3e8c6ce04d" },
  { slug: "purpose-and-glow", company: "Purpose & Glow Career Solutions", subject: "Contact page scan · Unverified estimate", exposure: "$213K – $329K", pages: 20, href: "/_blob/d0fedb6a3d7489248ccbb0ac885759eb", pdf: "/_blob/d0fedb6a3d7489248ccbb0ac885759eb" },
];

/** Generate matching book artwork for reports that have no supplied cover asset. */
function reportCover(report: GoldenReport): string {
  if (report.cover) return report.cover;
  const title = escapeHtml(report.company);
  const words = title.split(/\\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    if ((current + " " + word).trim().length > 17 && current) { lines.push(current); current = word; }
    else current = (current + " " + word).trim();
  }
  if (current) lines.push(current);
  const tspans = lines.map((line, i) => `<tspan x="70" dy="${i ? 76 : 0}">${line}</tspan>`).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1200" viewBox="0 0 800 1200"><rect width="800" height="1200" fill="#080c13"/><rect x="29" y="29" width="742" height="1142" fill="none" stroke="#cba460" stroke-width="2"/><rect x="48" y="48" width="704" height="1104" fill="none" stroke="#cba460" stroke-opacity=".28"/><path d="M70 225H730M70 925H730" stroke="#cba460" stroke-width="3"/><text x="70" y="145" font-family="Arial,sans-serif" font-size="28" font-weight="700" letter-spacing="6" fill="#e6bd68">AETHERIS / GOLDEN REPORT</text><text x="70" y="435" font-family="Arial,sans-serif" font-size="58" font-weight="800" fill="#f6f1e9">${tspans}</text><text x="70" y="1005" font-family="Arial,sans-serif" font-size="24" letter-spacing="4" fill="#e6bd68">BUSINESS FORENSICS</text><text x="70" y="1065" font-family="Arial,sans-serif" font-size="24" fill="#e6bd68">${report.pages} PAGES</text></svg>`;
  return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
}

/** One renderer for every report location, including existing PDF modal links. */
function GoldenReportBook(report: GoldenReport, index: number): string {
  const company = escapeHtml(report.company);
  const href = escapeHtml(report.href);
  const pdf = report.pdf ? ` data-pdf="${escapeHtml(report.pdf)}"` : "";
  return `<article class="golden-book-item">
    <a class="golden-book-link" href="${href}"${pdf} aria-label="Read the ${company} Golden Report">
      <span class="golden-book-visual"><img src="${escapeHtml(reportCover(report))}" alt="Golden Report cover for ${company}" width="800" height="1200" loading="lazy" decoding="async"></span>
    </a>
    <div class="golden-book-info">
      <span class="golden-book-index">GOLDEN REPORT / ${String(index + 1).padStart(2, "0")}${report.area ? " · " + escapeHtml(report.area) : ""}</span>
      <h3>${company}</h3>
      <p>${escapeHtml(report.findings || report.subject)}</p>
      <div class="golden-book-exposure"><span>Modeled annual exposure</span><strong>${escapeHtml(report.exposure)}</strong></div>
      <a class="golden-book-read" href="${href}"${pdf}>Read the report <span aria-hidden="true">↗</span></a>
      <span class="golden-book-pages">${report.pages} pages</span>
    </div>
  </article>`;
}

function renderGoldenReportBooks(reports: GoldenReport[], heading: boolean): string {
  const cards = reports.map((report) => GoldenReportBook(report, goldenReports.indexOf(report))).join("\\n");
  if (!heading) return `<div class="golden-book-grid">${cards}</div>`;
  return `<div class="golden-book-shelf" id="golden-report-books" aria-labelledby="golden-report-books-title">
    <div class="golden-book-heading"><div><p class="golden-book-kicker">SELECTED WORK / AETHERIS BUSINESS FORENSICS</p><h2 id="golden-report-books-title">The Golden <span>Reports.</span></h2></div><p>Three forensic investigations, presented as an executive collection. Open a volume to read its archived findings.</p></div>
    <div class="golden-book-grid">${cards}</div>
    <p class="golden-book-notice">Figures are modeled exposure estimates, not confirmed losses or recovered revenue. Online editions provide extracted report text, not the original PDF layout.</p>
  </div>`;
}

function unifyGoldenReportAreas(html: string): string {
  // Keep the original section and modal machinery, but replace its mixed legacy cards.
  return html.replace(/(<section class="cases" id="reports"[\\s\\S]*?<div class="cgrid">)[\\s\\S]*?(<\\/div>\\s*<\\/section>)/,
    (_match, start: string, end: string) => start.replace('<div class="cgrid">', '') +
      renderGoldenReportBooks(goldenReports.slice(3), false) + end.replace(/^<\\/div>/, ''));
}

/** Compose the page on both server and client so the original HTML stays intact. */
export function enhancePortfolioPage(original: string, builds: PortfolioBuild[], simulator: string, chrome: string): string {
  if (!original.includes('<section class="cases"') || !original.includes('<section class="about"')) {
    return original;
  }
  return unifyGoldenReportAreas(renderNavigation(original)
    .replace('<span>JOSEPH TONEY</span></div>', '<span>JOSEPH TONEY</span><b id="introN">000</b></div>')
    .replace('<header class="nav">', `${chrome}\n<header class="nav">`)
    .replace('<section class="work"', `${simulator}\n  <section class="work"`)
    .replace("67 live products. Drag through a few that find leaks and fix them.",
      "Six featured builds. Then explore the full project library below.")
    .replace('<div class="work-foot">', `${renderGoldenReportBooks(goldenReports.slice(0, 3), true)}\n    <div class="work-foot">`)
    .replace(/<section class="cases" id="reports"[\s\S]*?<\/section>/, `${renderBuildGallery(builds)}\n${renderArchivedGoldenReports()}`)
    .replace('<section class="about"', `${renderExperience()}\n  <section class="about"`);
}
