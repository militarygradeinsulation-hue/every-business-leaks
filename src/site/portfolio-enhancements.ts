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
        <h2 id="build-gallery-title">Systems <span>in motion.</span></h2>
      </div>
      <p>Explore real builds in a curved 3D gallery. Drag or use arrows to move through the systems. Open a build to see the live product.</p>
    </header>
    <div id="systems-motion-carousel" class="portfolio-carousel-mount" aria-label="Interactive portfolio projects"></div>
    <div class="build-library-fallback" aria-label="Systems gallery fallback: all ${builds.length} builds">
      <p class="build-library-fallback-note">Explore the builds. Swipe sideways to see all ${builds.length} systems.</p>
      <div class="build-library-fallback-track">${cards}</div>
    </div>
    <div class="build-gallery-foot">
      <span>Drag, flick, or use the arrows to explore ${builds.length} systems. Select Open this build to see a live project.</span>
      <a href="https://huggable-images-hub.lovable.app/" target="_blank" rel="noopener noreferrer">View the original build library ↗</a>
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
  onlineHref: string;
  pdfPages: number;
  cover: string;
  area: string;
  findings: string;
  group: "featured" | "archive";
  pdf?: string;
  editionLabel?: string;
  needsReview?: boolean;
};

/** Single verified source for every portfolio Golden Report. */
export const goldenReports: GoldenReport[] = [
  { slug: "shamrock-companies", company: "Shamrock Companies", subject: "Tim Berry", exposure: "$1.51M – $2.12M", pages: 79, href: "/reports/shamrock-companies.pdf", onlineHref: "/reports/shamrock-companies.html", pdfPages: 109, cover: "/covers/shamrock-companies.svg", area: "Marketing / Services", findings: "Service presentation, messaging, and conversion friction", group: "featured" },
  { slug: "tcc-rocks", company: "TCC", subject: "Retail Operations", exposure: "$371K – $626K", pages: 74, href: "/reports/tcc-rocks.pdf", onlineHref: "/reports/tcc-rocks.html", pdfPages: 104, cover: "/covers/tcc-rocks.svg", area: "Wireless Retail", findings: "Duplicated promotions, visibility, and conversion paths", group: "featured" },
  { slug: "1795-group", company: "1795 Group", subject: "Tim Jordan", exposure: "$375K – $791K", pages: 66, href: "/reports/1795-group.pdf", onlineHref: "/reports/1795-group.html", pdfPages: 93, cover: "/covers/1795-group.svg", area: "Consulting / Professional Services", findings: "Service clarity, lead capture, and performance tracking", group: "featured" },
  { slug: "stay-dry-roofing", company: "Stay Dry Roofing", subject: "Residential and commercial roofing", exposure: "$865K – $1.86M", pages: 21, href: "/reports/stay-dry-roofing.pdf", onlineHref: "/reports/stay-dry-roofing.html", pdfPages: 39, cover: "/covers/stay-dry-roofing.svg", area: "Roofing", findings: "12 priced leaks · Grade B", group: "archive" },
  { slug: "degrandis-consulting", company: "DeGrandis Consulting", subject: "Prepared for Joe Degrandis", exposure: "$378K – $469K", pages: 22, href: "/reports/degrandis-consulting.pdf", onlineHref: "/reports/degrandis-consulting.html", pdfPages: 41, cover: "/covers/degrandis-consulting.svg", area: "Consulting", findings: "13 priced leaks · Grade F", group: "archive" },
  { slug: "gpd-group", company: "GPD Group", subject: "Prepared for Joe Ciuni", exposure: "$333K – $437K", pages: 24, href: "/reports/gpd-group.pdf", onlineHref: "/reports/gpd-group.html", pdfPages: 44, cover: "/covers/gpd-group.svg", area: "Architecture / Engineering", findings: "12 priced leaks · Grade C", group: "archive" },
  { slug: "hamida-architects", company: "Hamida Architects", subject: "Architecture", exposure: "$218K – $354K", pages: 71, href: "/reports/hamida-architects.pdf", onlineHref: "/reports/hamida-architects.html", pdfPages: 95, cover: "/covers/hamida-architects.svg", area: "Architecture", findings: "Complete forensic file", group: "archive" },
  { slug: "purpose-and-glow", company: "Purpose & Glow Career Solutions", subject: "Contact page scan", exposure: "$213K – $329K", pages: 14, editionLabel: "14 chapters · Unverified draft", needsReview: true, href: "/reports/purpose-and-glow.pdf", onlineHref: "/reports/purpose-and-glow.html", pdfPages: 28, cover: "/covers/purpose-and-glow.svg", area: "Career Services", findings: "Grade F · Findings marked unverified", group: "archive" },
];

/** One book component for Work and Reports. A PDF report retains the existing viewer hook. */
export function GoldenReportBook(report: GoldenReport, index: number): string {
  const href = escapeHtml(report.href);
  const pdf = "";
  return `<article class="golden-book-item">
    <a class="golden-book-link" href="${href}" target="_blank" rel="noopener noreferrer" aria-label="Open PDF of the ${escapeHtml(report.company)} Golden Report">
      <span class="golden-book-visual">
        <img src="${escapeHtml(report.cover)}" alt="Golden Report book cover for ${escapeHtml(report.company)}" width="800" height="1200" loading="lazy">
      </span>
      <span class="golden-book-title-for-viewer" hidden><h3>${escapeHtml(report.company)}</h3></span>
    </a>
    <div class="golden-book-info">
      <span class="golden-book-index">GOLDEN REPORT / ${String(index + 1).padStart(2, "0")} · ${escapeHtml(report.area)}</span>
      <h3>${escapeHtml(report.company)}</h3>
      <p>${escapeHtml(report.subject)}</p>
      ${report.needsReview ? '<p class="golden-book-verification">Unverified · Needs review</p>' : ""}
      <div class="golden-book-exposure"><span>Modeled annual exposure</span><strong>${escapeHtml(report.exposure)}</strong></div>
      <a class="golden-book-read" href="${href}" target="_blank" rel="noopener noreferrer">Open Report PDF <span aria-hidden="true">↗</span></a>
      <div class="golden-report-actions">
        <a class="golden-book-download" href="${href}" download="${escapeHtml(report.slug)}.pdf">Download PDF</a>
        <a class="golden-book-online" href="${escapeHtml(report.onlineHref)}">Read online</a>
      </div>
      <span class="golden-book-pages">${report.needsReview ? "Unverified draft · " : ""}${report.pages} source ${report.needsReview ? "chapters" : "pages"} · ${report.pdfPages}-page PDF text edition</span>
    </div>
  </article>`;
}

function renderGoldenReportGrid(reports: GoldenReport[], offset: number): string {
  return `<div class="golden-book-grid">${reports.map((report, i) => GoldenReportBook(report, offset + i)).join("\n")}</div>`;
}

function renderGoldenReportBooks(): string {
  return `<div class="golden-book-shelf" id="golden-report-books" aria-labelledby="golden-report-books-title">
    <div class="golden-book-heading">
      <div><p class="golden-book-kicker">SELECTED WORK / AETHERIS BUSINESS FORENSICS</p>
        <h2 id="golden-report-books-title">The Golden <span>Reports.</span></h2>
      </div>
      <p>Three forensic investigations shown in the full-size 3D book collection. Select a cover to read the report.</p>
    </div>
    <div id="golden-featured-flow" class="portfolio-report-flow-mount" aria-label="Featured Golden Report book carousel"></div>
    <div class="golden-report-fallback" aria-label="Featured Golden Reports">
      ${renderGoldenReportGrid(goldenReports.filter(report => report.group === "featured"), 0)}
    </div>
    <p class="golden-book-notice">Financial figures are modeled exposure estimates, not confirmed losses. Downloadable PDFs contain source-based text editions; original PDF graphics and page layouts are not reproduced.</p>
  </div>`;
}

function renderArchivedGoldenReports(): string {
  return `<section class="cases" id="reports" aria-labelledby="cases-h">
    <div class="sec">
      <h2 class="big" id="cases-h"><span class="l"><span>Read the</span></span><span class="l"><span class="red">evidence.</span></span></h2>
      <p class="lede">Five additional Golden Reports in a full-size 3D book collection. Select a cover to read the source-based report.</p>
    </div>
    <div id="golden-archive-flow" class="portfolio-report-flow-mount" aria-label="Golden Report archive carousel"></div>
    <div class="golden-report-fallback" aria-label="Archived Golden Reports">
      ${renderGoldenReportGrid(goldenReports.filter(report => report.group === "archive"), goldenReports.filter(report => report.group === "featured").length)}
    </div>
    <p class="golden-book-notice">Annual figures are modeled estimates, not verified losses. Each cover opens a downloadable PDF text edition with the source findings; original PDF artwork is not reproduced.</p>
  </section>`;
}

/** Compose the page on both server and client so the original HTML stays intact. */
export function enhancePortfolioPage(original: string, builds: PortfolioBuild[], simulator: string, chrome: string): string {
  if (!original.includes('<section class="cases"') || !original.includes('<section class="about"')) {
    return original;
  }
  return renderNavigation(original)
    .replace('<span>AETHERIS TECHNOLOGY</span></div>', '<span>AETHERIS TECHNOLOGY</span><b id="introN">000</b></div>')
    .replace('<header class="nav">', `${chrome}\n<header class="nav">`)
    .replace('<section class="work"', `${simulator}\n  <section class="work"`)
    .replace("67 live products. Drag through a few that find leaks and fix them.",
      "Six featured builds. Then explore the full project library below.")
    .replace('<div class="work-foot">', `${renderGoldenReportBooks()}\n    <div class="work-foot">`)
    .replace(/<section class="cases" id="reports"[\s\S]*?<\/section>/, `${renderBuildGallery(builds)}\n${renderArchivedGoldenReports()}`)
    .replace('<section class="about"', `${renderExperience()}\n  <section class="about"`);
}
