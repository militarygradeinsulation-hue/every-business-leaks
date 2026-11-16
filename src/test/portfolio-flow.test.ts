import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import rawBody from "@/site/body.html?raw";
import catalog from "@/site/build-catalog.json";
import v4Simulator from "@/site/jt-v4-simulator.html?raw";
import v4Chrome from "@/site/jt-v4-chrome.html?raw";
import v4Effects from "@/site/jt-v4-effects.js.txt?raw";
import { enhancePortfolioPage, goldenReports } from "@/site/portfolio-enhancements";
import { MINDPRINT_PORTFOLIO_EXAMPLES } from "@/site/mindprint-portfolio-data";

const file = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");
const enhancedBody = enhancePortfolioPage(rawBody, catalog, v4Simulator, v4Chrome);
const doc = new DOMParser().parseFromString(enhancedBody, "text/html");
const css = file("src/site/portfolio.css");

describe("Correct Every Business Leaks website branding", () => {
  it("replaces both visible Joseph Toney brand labels with Aetheris", () => {
    expect(doc.querySelector(".nav .mark")?.textContent?.trim()).toBe("AETHERIS TECHNOLOGY");
    expect(doc.querySelector(".intro span")?.textContent?.trim()).toBe("AETHERIS TECHNOLOGY");
    expect(doc.querySelector("#top .who b")?.textContent?.trim()).toBe("Aetheris Technology");
    expect(doc.querySelector("footer")?.textContent).toContain("© 2026 Aetheris Technology");
    expect(doc.querySelector("footer")?.textContent).not.toContain("© 2026 Joseph Toney");
    expect(enhancedBody).not.toContain("Built and</span>");
  });

  it("uses the exact existing navigation routes and a red Portal Login button", () => {
    const expected = ["leak", "proof", "deliverables", "pricing", "reports", "work", "about"];
    const desktop = Array.from(doc.querySelectorAll<HTMLAnchorElement>(".desktop-nav a"));
    const mobile = Array.from(doc.querySelectorAll<HTMLAnchorElement>(".mobile-nav nav a"))
      .filter(link => !link.classList.contains("nav-portal-mobile"));
    expect(desktop.map(link => link.hash.slice(1))).toEqual(expected);
    expect(mobile.map(link => link.hash.slice(1))).toEqual(expected);
    for (const id of expected) expect(doc.getElementById(id), id).not.toBeNull();
    expect(doc.querySelector<HTMLAnchorElement>(".nav-portal")?.getAttribute("href")).toBe("/portal");
    expect(doc.querySelector<HTMLAnchorElement>(".nav-portal-mobile")?.getAttribute("href")).toBe("/portal");
    const finalPortalRule = [...css.matchAll(/\.nav \.nav-portal\{([^}]+)\}/g)].at(-1)?.[1];
    expect(finalPortalRule).toContain("background:#c44043");
    expect(finalPortalRule).toContain("color:#fff");
    expect(finalPortalRule).toContain("border-radius:9999px");
    expect(finalPortalRule).toContain("font-weight:800");
    expect(css).not.toContain("#f26a31");
    const portal = file("src/routes/portal.tsx");
    expect(portal).toContain('Access code required.');
    expect(portal).toContain('bg-[#07101d]');
    expect(portal).toContain('href="/portal"');
    expect(portal).not.toContain("#e6bd68");
    expect(portal).not.toContain("JOSEPH TONEY");
  });
});

describe("Work opens original saved full Mindprint Intel Reports", () => {
  it("replaces the entire Built and Running section, including its large copied screenshots", () => {
    const work = doc.querySelector<HTMLElement>("#work");
    expect(work).not.toBeNull();
    expect(work?.classList.contains("mindprint-work")).toBe(true);
    expect(work?.textContent).toContain("Walk in");
    expect(work?.textContent).toContain("knowing.");
    expect(work?.textContent).not.toContain("Built and running");
    expect(work?.querySelector("#strip")).toBeNull();
    expect(work?.querySelectorAll("a.card")).toHaveLength(0);
    expect(doc.getElementById("mindprint-examples-mount")).not.toBeNull();
    expect(work?.querySelectorAll(".mindprint-fallback-card")).toHaveLength(4);
  });

  it("uses original saved Intel Report share links rather than editorial sample profiles", () => {
    expect(MINDPRINT_PORTFOLIO_EXAMPLES.map(person => person.name)).toEqual([
      "Alex Hormozi", "Codie Sanchez", "Gary Vaynerchuk", "Justin Welsh",
    ]);
    expect(MINDPRINT_PORTFOLIO_EXAMPLES.map(person => person.href)).toEqual([
      "https://businessforensics.tech/shared-intel/b3duZXI.XOkkyYu5Cuw3_sdeX6zAMiN3vD7uWP3X8q6Dh6pA1-M",
      "https://businessforensics.tech/shared-intel/b3duZXI._SWaQWj6_udrvjQG5Z-fpobIX-Ef-jB6kCtQHjscD8g",
      "https://businessforensics.tech/shared-intel/b3duZXI.49YOAHG-6GHVsh7KBf6DkQn7XIr9OXyupzN34WjkAbI",
      "https://businessforensics.tech/shared-intel/b3duZXI.PAT1Ereym5t2C_35SnyhGT-yQU49QJnF4L8AL5q55OI",
    ]);
    const cards = [...doc.querySelectorAll<HTMLAnchorElement>(".mindprint-fallback-card")];
    cards.forEach((card, i) => {
      const person = MINDPRINT_PORTFOLIO_EXAMPLES[i]!;
      expect(card.getAttribute("href")).toBe(person.portfolioHref);
      expect(card.getAttribute("href")).toBe("/mindprint/" + person.slug);
      expect(card.getAttribute("aria-label")).toContain("full live Mindprint");
      expect(card.querySelector("img")?.getAttribute("src")).toBe(person.src);
      expect(person.fallbackSrc).toMatch(/^https:\/\//);
      expect(new URL(person.href).pathname).toMatch(/^\/shared-intel\/b3duZXI\.[A-Za-z0-9_-]{43}$/);
      expect(person.liveHref).toMatch(/^https:\/\/mindsteal\.lovable\.app\/shared-intel\/b3duZXI\.[A-Za-z0-9_-]{43}$/);
    });
    const animated = file("src/components/ui/animated-testimonials.tsx");
    expect(animated).toContain("AnimatePresence");
    expect(animated).toContain("useReducedMotion");
    expect(animated).toContain("fallbackSrc");
    expect(animated).toContain("portfolioHref ??");
    expect(animated).toContain("View full live Mindprint");
    expect(animated).toContain("Open original report in a new tab");
    const reader = file("src/routes/mindprint.$slug.tsx");
    expect(reader).toContain('createFileRoute("/mindprint/$slug")');
    expect(reader).toContain('src={person.liveHref}');
    expect(reader).toContain('title={person.name + " original full Mindprint Intel Report, with Quick, Full and Intel views"}');
    expect(reader).not.toContain("/examples/");
    expect(animated).not.toContain('from "next/image"');
    expect(animated).not.toContain("@tabler/icons-react");
    expect(workspaceIsSafe()).toBe(true);
  });

  it("removes the Active Builds gallery from the homepage while retaining source data", () => {
    expect(catalog).toHaveLength(67);
    expect(new Set(catalog.map(build => build.url)).size).toBe(67);
    expect(doc.querySelector("#build-gallery")).toBeNull();
    expect(doc.querySelector("#systems-motion-carousel")).toBeNull();
    expect(doc.querySelector(".build-library-fallback")).toBeNull();
    expect(file("src/routes/index.tsx")).not.toContain("mounts.builds");
  });
});

function workspaceIsSafe() {
  const text = file("src/routes/index.tsx");
  return text.includes("createPortal(") &&
    text.includes("mounts.people") &&
    text.includes("testimonials={MINDPRINT_PORTFOLIO_EXAMPLES}") &&
    !text.includes("featuredReports") &&
    !text.includes("reportViewer");
}

describe("Only original Golden Report PDFs can be opened", () => {
  const pdfPaths = [
    "stay-dry-roofing.pdf", "joe-degrandis.pdf", "joe-ciuni.pdf", "hamida-architects.pdf",
  ];
  const coverPaths = pdfPaths.map(path => path.replace(".pdf", "-cover.jpg"));

  it("points at the four original verified PDF files and matching original cover art", () => {
    expect(goldenReports).toHaveLength(4);
    expect(goldenReports.map(report => report.pages)).toEqual([21, 22, 24, 71]);
    expect(goldenReports.map(report => new URL(report.href, "https://site.example").pathname)).toEqual(
      pdfPaths.map(path => "/golden-reports/" + path),
    );
    expect(goldenReports.map(report => new URL(report.cover, "https://site.example").pathname)).toEqual(
      coverPaths.map(path => "/golden-reports/" + path),
    );
    expect(goldenReports.every(report =>
      report.href.startsWith("/golden-reports/") &&
      report.cover.startsWith("/golden-reports/")
    )).toBe(true);
  });

  it("makes every PDF cover and text link open the original source document directly", () => {
    const cards = [...doc.querySelectorAll<HTMLElement>("#reports .golden-book-item")];
    expect(cards).toHaveLength(4);
    for (const [index, card] of cards.entries()) {
      const report = goldenReports[index]!;
      const links = [...card.querySelectorAll<HTMLAnchorElement>("a")];
      expect(links).toHaveLength(3);
      for (const link of links.slice(0, 2)) {
        expect(link.getAttribute("href")).toBe(report.href);
        expect(link.target).toBe("_blank");
        expect(link.rel).toContain("noopener");
        expect(link.getAttribute("type")).toBe("application/pdf");
        expect(link.hasAttribute("data-pdf")).toBe(false);
      }
      expect(card.querySelector("img")?.getAttribute("src")).toBe(report.cover);
      expect(card.querySelector<HTMLAnchorElement>(".golden-book-download")?.getAttribute("download")).toBe(`${report.slug}-golden-report.pdf`);
      expect(card.textContent).toContain("not audited");
      expect(card.textContent).toContain("Original PDF");
    }
    expect(doc.querySelectorAll('#reports a[href^="/reports/"]')).toHaveLength(0);
  });

  it("never displays HTML reconstructions or unverified Golden Report drafts", () => {
    expect(doc.querySelectorAll("#golden-featured-flow")).toHaveLength(0);
    expect(doc.querySelectorAll("#reports .golden-book-item")).toHaveLength(4);
    expect(doc.querySelectorAll("#reports details")).toHaveLength(0);
    expect(doc.querySelector("#reports")?.textContent).not.toContain("Unverified draft");
    expect(doc.querySelector("#reports")?.textContent).toContain("original PDF");
    expect(doc.querySelector("#reports")?.textContent).toContain("Modeled");
    expect(doc.querySelector("#top .btn-line")?.getAttribute("href")).toBe("#reports");
    expect(doc.querySelector("#golden-archive-flow + .golden-report-fallback")).not.toBeNull();
  });
});

describe("No unrelated site functionality was removed", () => {
  it("keeps the simulator controls, original meeting booking, about and contact actions", () => {
    for (const id of ["sim", "sLeads", "sJob", "sReply", "sFollow", "simN", "simD", "simC", "about", "book"]) {
      expect(doc.getElementById(id), id).not.toBeNull();
    }
    expect(doc.querySelector("#sim")?.textContent).toContain("illustrative model");
    expect(doc.querySelectorAll('a[href^="mailto:"]').length).toBeGreaterThan(0);
    expect(doc.querySelector('#book a[href*="cal.com/"]')).not.toBeNull();
  });

  it("retains the visual effects HUD and responsive fallback", () => {
    for (const id of ["gl", "introN", "hudBar", "hudRail", "hudPts", "hudLeaks", "hudZ", "cur", "curD"]) {
      expect(doc.getElementById(id), id).not.toBeNull();
    }
    expect(v4Effects).toContain("WebGL disabled after render error");
    expect(css).toContain("@media(max-width:750px)");
    expect(css).toContain("@media(prefers-reduced-motion:reduce)");
  });

  it("keeps the original section flow and three working portals", () => {
    const sections = ["top", "leak", "find", "fix", "proof", "questions", "deliverables", "pricing", "reports", "work", "sim", "experience", "about", "book"];
    const positions = sections.map(id => enhancedBody.indexOf('id="' + id + '"'));
    expect(positions.every(position => position >= 0)).toBe(true);
    expect([...positions].sort((a, b) => a - b)).toEqual(positions);
    expect(doc.querySelectorAll(".portfolio-roles article")).toHaveLength(3);
  });
});

describe("Business Forensics services and pricing", () => {
  it("offers three CEO choices and optional monthly support", () => {
    const section = doc.querySelector<HTMLElement>("#pricing");
    expect(section).not.toBeNull();
    expect(section?.querySelector("h2")?.textContent).toContain("Find It.");
    expect(section?.querySelectorAll(".service-choice")).toHaveLength(3);
    expect([...section!.querySelectorAll(".service-choice")].map(card => card.querySelector("h3")?.textContent)).toEqual(["Find It.", "Fix It.", "Scale It."]);
    expect([...section!.querySelectorAll(".service-choice-price")].map(item => item.textContent)).toEqual(["$2,500–$7,500", "$10,000–$25,000", "$25,000–$75,000+"]);
    expect(section?.textContent).toContain("Business Forensic Assessment");
    expect(section?.textContent).toContain("Proof-of-Value Pilot");
    expect(section?.textContent).toContain("Full Implementation");
    expect(section?.querySelector(".service-support-price")?.textContent).toContain("$1,500–$5,000");
    expect(section?.textContent).toContain("Ongoing Intelligence & Optimization");
    expect(section?.textContent).toContain("not guarantees");
  });

  it("keeps the free CTA, cinematic background, original reports, and Mindprint", () => {
    const cta = doc.querySelector<HTMLAnchorElement>("#pricing .service-proof-cta");
    expect(cta?.getAttribute("href")).toBe(doc.querySelector<HTMLAnchorElement>(".navcta")?.getAttribute("href"));
    expect(cta?.textContent).toContain("Show Me My Business");
    expect(cta?.getAttribute("target")).toBe("_blank");
    expect(doc.querySelector("#gl")).not.toBeNull();
    expect(doc.querySelector("#systems-motion-carousel")).toBeNull();
    expect(doc.querySelector("#golden-archive-flow")).not.toBeNull();
    expect(doc.querySelector("#mindprint-examples-mount")).not.toBeNull();
    expect(css).toContain(".service-pricing");
    expect(css).toContain("@media(max-width:700px)");
  });
});

describe("CEO-first website flow without removing visual effects", () => {
  it("shows evidence and clear deliverables before service choices", () => {
    const ids = ["top", "leak", "find", "fix", "proof", "questions", "deliverables", "pricing", "reports", "work", "sim", "experience", "about", "book"];
    const actual = Array.from(doc.querySelectorAll("main > section[id]"))
      .map(el => el.id);
    expect(actual).toEqual(ids);
    const proof = doc.querySelector<HTMLElement>("#proof");
    expect(proof?.querySelector("h2")?.textContent).toContain("See the evidence.");
    expect(proof?.textContent).toContain("not verified losses");
    expect(proof?.querySelector<HTMLAnchorElement>(".proof-preview-link")?.getAttribute("href")).toBe("/golden-reports/stay-dry-roofing.pdf");
    expect(proof?.querySelector<HTMLImageElement>(".proof-preview-report img")?.getAttribute("src")).toBe("/golden-reports/stay-dry-roofing-cover.jpg");
    expect(doc.querySelector<HTMLAnchorElement>("#top .btn-line")?.getAttribute("href")).toBe("#proof");
    expect(doc.querySelector<HTMLAnchorElement>("#top .btn-red")?.textContent).toBe("Show Me My Business");
    expect(doc.querySelector("#top .who")?.textContent).toContain("show you the evidence");
  });

  it("keeps original scroll scenes, moving marquee, sources, and four Mindprint faces", () => {
    expect(doc.querySelectorAll(".scene.tall")).toHaveLength(3);
    expect(doc.querySelectorAll(".marq-item")).toHaveLength(12);
    expect(doc.querySelector(".marq")?.textContent).not.toContain("Top 10%");
    expect(doc.querySelectorAll(".mindprint-fallback-card")).toHaveLength(4);
    expect(doc.querySelectorAll(".golden-book-item")).toHaveLength(4);
    expect(doc.querySelectorAll(".build-library-fallback-track .build-reel-card")).toHaveLength(0);
    expect(doc.querySelector("#systems-motion-carousel")).toBeNull();
    expect(doc.querySelector("#golden-archive-flow")).not.toBeNull();
    expect(doc.querySelector("#simC")).not.toBeNull();
    expect(doc.querySelector("#gl")).not.toBeNull();
    expect(css).toContain(".proof-preview");
  });

  it("keeps prices, calls to action, and about information accessible", () => {
    const pricing = doc.querySelector<HTMLElement>("#pricing");
    expect(pricing?.querySelectorAll(".service-choice")).toHaveLength(3);
    expect(pricing?.textContent).toContain("$2,500–$7,500");
    expect(pricing?.textContent).toContain("$10,000–$25,000");
    expect(pricing?.textContent).toContain("$25,000–$75,000+");
    expect(pricing?.textContent).toContain("$1,500–$5,000");
    expect(doc.querySelector("#experience .portfolio-roles")?.querySelectorAll("article")).toHaveLength(3);
    expect(doc.querySelector("#about .facts")).not.toBeNull();
    expect(doc.querySelector<HTMLAnchorElement>("#book .btn-red")?.textContent).toBe("Show Me My Business");
    expect(doc.querySelector<HTMLAnchorElement>("#pricing .service-proof-cta")?.href).toBe(doc.querySelector<HTMLAnchorElement>("#book .btn-red")?.href);
  });
});


describe("Clear business problems instead of unexplained internal metrics", () => {
  it("shows three familiar problems and keeps the animated count-up elements", () => {
    const leak = doc.querySelector<HTMLElement>("#leak");
    const cards = [...leak!.querySelectorAll<HTMLElement>(".drip")];
    expect(cards).toHaveLength(3);
    expect(cards.map(card => card.querySelector("strong")?.textContent)).toEqual([
      "Missed sales.", "Wasted time.", "Lost profit.",
    ]);
    expect(cards.map(card => card.querySelector("b")?.getAttribute("data-count"))).toEqual(["1", "2", "3"]);
    expect(cards.every(card => card.textContent?.includes("A customer") || card.textContent?.includes("Your team") || card.textContent?.includes("Delays"))).toBe(true);
    expect(leak?.textContent).not.toContain("957");
    expect(leak?.textContent).not.toContain("157 workflows");
    expect(leak?.textContent).not.toContain("rendering");
    expect(css).toContain(".leak-types .drip b::before");
  });

  it("explains the old-versus-new choice without unexplained 22-to-3 figures", () => {
    const fix = doc.querySelector<HTMLElement>("#fix .swap");
    expect(fix?.classList.contains("swap-clear")).toBe(true);
    expect(fix?.querySelector(".from")?.textContent).toBe("GUESS");
    expect(fix?.querySelector(".to")?.textContent).toBe("KNOW");
    expect(fix?.querySelector("small")?.textContent).toContain("seeing the cause");
    expect(fix?.getAttribute("aria-label")).toContain("knowing what to fix");
    expect(fix?.textContent).not.toContain("business days per rendering");
    expect(css).toContain(".swap-clear");
    expect(v4Effects).toContain("['.drip',-18]");
    expect(v4Effects).toContain("['.swap',-26]");
  });
});


describe("Three simple business questions explain the Aetheris process", () => {
  it("appears after the evidence example and before the deliverables", () => {
    const questions = doc.querySelector<HTMLElement>("main > #questions");
    expect(questions).not.toBeNull();
    expect(questions?.previousElementSibling?.id).toBe("proof");
    expect(questions?.nextElementSibling?.id).toBe("deliverables");
    expect(questions?.querySelectorAll(".business-question-card")).toHaveLength(3);
    expect(questions?.querySelector("#questions-title")?.textContent).toContain("Three questions.");
    expect(questions?.querySelector<HTMLAnchorElement>(".business-questions-link")?.getAttribute("href")).toBe("#deliverables");
  });

  it("asks clear sales, marketing, and operations questions without implying a leak is already proven", () => {
    const questions = doc.querySelector<HTMLElement>("#questions")!;
    const cards = [...questions.querySelectorAll<HTMLElement>(".business-question-card")];
    expect(cards.map(card => card.querySelector("h3")?.textContent)).toEqual([
      "How long does it take to turn a lead into a paying customer?",
      "Where do your customers come from?",
      "What systems do you use to manage your business?",
    ]);
    expect(cards.map(card => card.querySelector(".business-question-topic")?.textContent)).toEqual([
      "SALES", "MARKETING", "OPERATIONS",
    ]);
    expect(questions.textContent).toContain("Your answers tell me where to look.");
    expect(questions.textContent).toContain("first lead to the final payment");
    expect(questions.textContent).toContain("That is business forensics.");
    expect(questions.textContent).not.toContain("AI-powered");
  });

  it("retains the visual systems and provides accessible mobile layout", () => {
    expect(doc.querySelector("#gl")).not.toBeNull();
    expect(doc.querySelector("#systems-motion-carousel")).toBeNull();
    expect(doc.querySelector("#golden-archive-flow")).not.toBeNull();
    expect(doc.querySelectorAll(".mindprint-fallback-card")).toHaveLength(4);
    expect(doc.querySelector("#pricing-tiles-mount")).not.toBeNull();
    expect(css).toContain(".business-questions-grid");
    expect(css).toContain("@media(max-width:650px)");
    expect(css).toContain("@media(prefers-reduced-motion:reduce)");
  });
});


describe("Client deliverables and focused investigation areas", () => {
  it("explains five tangible outputs before showing the service prices", () => {
    const section = doc.querySelector<HTMLElement>("main > #deliverables");
    expect(section).not.toBeNull();
    expect(section?.previousElementSibling?.id).toBe("questions");
    expect(section?.nextElementSibling?.id).toBe("pricing");
    const cards = [...section!.querySelectorAll<HTMLElement>(".client-output")];
    expect(cards).toHaveLength(5);
    expect(cards.map(el => el.querySelector("h3")?.textContent)).toEqual([
      "Business X-Ray Report",
      "Business Friction Map",
      "Financial Impact Model",
      "Prioritized Fix List",
      "30/60/90-Day Action Plan",
    ]);
    expect(cards.map(el => el.querySelector(".client-output-format")?.textContent)).toEqual([
      "PDF REPORT", "PROCESS DIAGRAM", "SPREADSHEET", "ACTION LIST", "ROADMAP",
    ]);
    expect(section?.textContent).toContain("Executive findings review");
    expect(section?.textContent).toContain("60 MINUTES");
    expect(section?.querySelector<HTMLAnchorElement>(".client-deliverables-cta")?.getAttribute("href")).toBe("#pricing");
  });

  it("shows sales, marketing, and operations only when a visitor opens them", () => {
    const section = doc.querySelector<HTMLElement>("#deliverables")!;
    const areas = [...section.querySelectorAll<HTMLDetailsElement>(".client-area")];
    expect(areas).toHaveLength(3);
    expect(areas.every(el => !el.open)).toBe(true);
    expect(areas.map(el => el.querySelector(".client-area-name")?.textContent?.trim().split("From")[0]?.trim())).toEqual([
      "Sales", "Marketing", "Operations",
    ]);
    expect(areas.every(el => el.querySelectorAll("li").length === 5)).toBe(true);
    expect(section.textContent).toContain("one agreed business area");
    expect(section.textContent).toContain("estimates, not guaranteed savings");
  });

  it("removes the active builds section without breaking reports, people, and pricing portals", () => {
    const route = file("src/routes/index.tsx");
    expect(doc.querySelector("#build-gallery")).toBeNull();
    expect(doc.querySelector("#systems-motion-carousel")).toBeNull();
    expect(doc.querySelector(".build-reel-card")).toBeNull();
    expect(doc.querySelector("#gl")).not.toBeNull();
    expect(doc.querySelector("#mindprint-examples-mount")).not.toBeNull();
    expect(doc.querySelector("#golden-archive-flow")).not.toBeNull();
    expect(doc.querySelector("#pricing-tiles-mount")).not.toBeNull();
    expect(route).toContain("mounts.people");
    expect(route).toContain("mounts.archive");
    expect(route).toContain("mounts.pricing");
    expect(route).not.toContain("CurvedLensCarousel");
    expect(route).not.toContain("mounts.builds");
    expect(css).toContain(".client-deliverables");
    expect(css).toContain("@media(max-width:690px)");
  });
});
