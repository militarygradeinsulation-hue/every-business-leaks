import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import rawBody from "@/site/body.html?raw";
import catalog from "@/site/build-catalog.json";
import v4Simulator from "@/site/jt-v4-simulator.html?raw";
import v4Chrome from "@/site/jt-v4-chrome.html?raw";
import v4Effects from "@/site/jt-v4-effects.js.txt?raw";
import reportViewer from "@/site/jt-report-viewer.js.txt?raw";
import siteCss from "@/site/site.css.txt?raw";
import { enhancePortfolioPage } from "@/site/portfolio-enhancements";

// Vitest stubs .css imports as empty even with ?raw, so read the stylesheet from disk.
const css = readFileSync(resolve(process.cwd(), "src/site/portfolio.css"), "utf8");

const enhancedBody = enhancePortfolioPage(rawBody, catalog, v4Simulator, v4Chrome);
const doc = new DOMParser().parseFromString(enhancedBody, "text/html");

describe("Working top navigation", () => {
  const header = doc.querySelector("header.nav");
  const desktop = Array.from(header?.querySelectorAll<HTMLAnchorElement>(".desktop-nav a") ?? []);
  const mobile = Array.from(header?.querySelectorAll<HTMLAnchorElement>(".mobile-nav nav a") ?? []);
  const expected = ["leak", "fix", "sim", "work", "build-gallery", "reports", "experience", "about"];
  
  it("shows a link to every section in both menus", () => {
    const desktopTargets = desktop.map(link => link.hash.slice(1));
    const mobileTargets = mobile.map(link => link.hash.slice(1));
    expect(desktopTargets).toEqual(expected);
    expect(mobileTargets).toEqual(expected);
    expect(desktopTargets.every(id => doc.getElementById(id))).toBe(true);
    expect(header?.querySelector("details.mobile-nav > summary")).toBeTruthy();
  });

  it("preserves top and booking links and adds the authenticated portal gateway", () => {
    expect(header?.querySelector<HTMLAnchorElement>(".mark")?.hash).toBe("#top");
    expect(header?.querySelector<HTMLAnchorElement>(".navcta")?.href).toContain("cal.com/aetheristechnology/");
    expect(header?.querySelector<HTMLAnchorElement>(".nav-portal")?.getAttribute("href")).toBe("/portal");
    expect(header?.querySelector<HTMLAnchorElement>(".nav-portal-mobile")?.getAttribute("href")).toBe("/portal");
  });
});

describe("Portfolio experience and curved build lens", () => {
  it("imports all 67 distinct linked builds", () => {
    expect(catalog).toHaveLength(67);
    expect(new Set(catalog.map(build => build.url)).size).toBe(67);
    expect(catalog.every(build =>
      build.title.length > 0 && build.description.length > 0 &&
      build.url.startsWith("https://") && build.image.startsWith("https://"),
    )).toBe(true);
  });

  it("shows the uploaded 3D system carousel without a collapsed dropdown and preserves all 67 links", () => {
    expect(doc.querySelectorAll(".build-reel-card")).toHaveLength(67);
    expect(doc.querySelectorAll(".build-reel-lane")).toHaveLength(0);
    expect(doc.getElementById("systems-motion-carousel")).not.toBeNull();
    expect(doc.querySelector(".build-library-fallback-note")?.textContent).toContain("67");
    expect(doc.querySelector(".build-library-fallback")).not.toBeNull();
    expect(doc.querySelector(".build-library-details")).toBeNull();
    expect(doc.querySelectorAll("#build-gallery details")).toHaveLength(0);
    expect(doc.querySelectorAll(".build-library-fallback-track .build-reel-card")).toHaveLength(67);
  });

  it("keeps the featured work, report gallery, experience and contact section in order", () => {
    const sections = ["sim", "work", "build-gallery", "reports", "experience", "about", "book"];
    const positions = sections.map(id => enhancedBody.indexOf('id="' + id + '"'));
    expect(positions.every(position => position >= 0)).toBe(true);
    expect([...positions].sort((a,b) => a-b)).toEqual(positions);
    expect(doc.querySelectorAll("#work .card")).toHaveLength(6);
    expect(doc.querySelectorAll("#reports .golden-book-item")).toHaveLength(5);
    expect(doc.querySelectorAll(".portfolio-roles article")).toHaveLength(6);
    expect(doc.querySelector('#experience .portfolio-proof')?.textContent).toContain("957");
  });

  it("has responsive scrolling and reduced-motion rules", () => {
    expect(css).toContain("@media (max-width:800px)");
    expect(css).toContain("overflow-x:auto");
    expect(css).toContain("@media (prefers-reduced-motion:reduce)");
    expect(css).toContain("animation-play-state:paused");
    expect(siteCss).not.toContain("min-height:160svh");
    expect(siteCss).toContain(".scene.tall .stick{position:static");
  });

  it("preserves external link safety on carousel cards", () => {
    const cards = Array.from(doc.querySelectorAll<HTMLAnchorElement>(".build-reel-card"));
    expect(cards.every(card => card.target === "_blank" && card.rel.includes("noopener"))).toBe(true);
  });
});

describe("V4 enhancements integrated without losing the portfolio", () => {
  it("includes the simulator and all four inputs", () => {
    const sim = doc.querySelector<HTMLElement>("#sim");
    expect(sim).toBeTruthy();
    expect(sim?.querySelectorAll('input[type="range"]')).toHaveLength(4);
    for (const id of ["sLeads","sJob","sReply","sFollow","simN","simD","simC"]) {
      expect(doc.getElementById(id), id).not.toBeNull();
    }
    expect(sim?.textContent).toContain("illustrative model");
    expect(sim?.querySelector('a[href*="cal.com/"]')).toBeTruthy();
  });

  it("retains the scroll HUD, intro counter and cursor elements", () => {
    for (const id of ["gl","introN","hudBar","hudRail","hudPts","hudLeaks","hudZ","cur","curD"]) {
      expect(doc.getElementById(id), id).not.toBeNull();
      expect(doc.querySelectorAll("#" + id)).toHaveLength(1);
    }
    expect(doc.querySelectorAll("#hudRail i")).toHaveLength(5);
  });

  it("preserves the build gallery, reports, modal and contact actions", () => {
    expect(doc.querySelectorAll(".build-library-fallback-track .build-reel-card")).toHaveLength(67);
    expect(doc.querySelectorAll("#work .card")).toHaveLength(6);
    expect(doc.querySelectorAll("#reports .golden-book-item")).toHaveLength(5);
    expect(doc.getElementById("rvModal")).not.toBeNull();
    expect(doc.querySelectorAll('a[href^="mailto:"]').length).toBeGreaterThan(0);
    expect(reportViewer).toContain("data-pdf");
  });

  it("provides the v4 interaction features and fallback path", () => {
    const v4Css = readFileSync(resolve(process.cwd(), "src/site/jt-v4-effects.css"), "utf8");
    expect(v4Effects).toContain("function decode(");
    expect(v4Effects).toContain("WebGLRenderer");
    expect(v4Effects).toContain("function model()");
    expect(v4Effects).toContain("WebGL disabled after render error");
    expect(v4Css).toContain("@media (prefers-reduced-motion:reduce)");
    expect(v4Css).toContain("max-width:800px");
    expect(reportViewer).not.toContain("WebGLRenderer");
  });
});

describe("Golden Report book shelf in existing Work section", () => {
  const shelf = doc.querySelector<HTMLElement>("#golden-report-books");
  const slugs = ["shamrock-companies", "tcc-rocks", "1795-group"];

  it("displays three accessible professional report covers in Work", () => {
    expect(shelf).not.toBeNull();
    expect(doc.querySelector("#work")?.contains(shelf)).toBe(true);
    expect(shelf?.querySelectorAll(".golden-book-item")).toHaveLength(3);
    expect(doc.getElementById("golden-featured-flow")).not.toBeNull();
    expect(doc.getElementById("golden-archive-flow")).not.toBeNull();
    expect(doc.querySelectorAll(".golden-report-fallback")).toHaveLength(2);
    expect(doc.querySelectorAll("details.golden-report-index")).toHaveLength(0);
    expect(doc.querySelectorAll("#golden-report-books details")).toHaveLength(0);
    expect(doc.querySelectorAll("#reports details")).toHaveLength(0);
    expect(shelf?.querySelectorAll(".golden-book-visual img")).toHaveLength(3);
    expect(shelf?.querySelector("h2")?.textContent).toContain("Golden");
  });

  it("links each cover and read action to the matching report archive", () => {
    const books = Array.from(shelf?.querySelectorAll<HTMLElement>(".golden-book-item") ?? []);
    for (let i = 0; i < slugs.length; i++) {
      const item = books[i];
      expect(item.querySelector<HTMLImageElement>("img")?.getAttribute("src")).toBe("/covers/" + slugs[i] + ".svg");
      expect(item.querySelector<HTMLAnchorElement>(".golden-book-link")?.getAttribute("href")).toBe("/reports/" + slugs[i] + ".pdf");
      expect(item.querySelector<HTMLAnchorElement>(".golden-book-read")?.getAttribute("href")).toBe("/reports/" + slugs[i] + ".pdf");
      expect(readFileSync(resolve(process.cwd(), "public/covers/" + slugs[i] + ".svg"), "utf8")).toContain("<svg");
      const archive = readFileSync(resolve(process.cwd(), "public/reports/" + slugs[i] + ".html"), "utf8");
      expect(archive).toContain("Read the evidence.");
      expect(archive).toContain("Report archive / extracted edition");
      expect(archive).toContain("Page 1 of");
    }
  });

  it("keeps modeled exposure clearly identified and the existing report viewer intact", () => {
    expect(shelf?.textContent).toContain("modeled exposure estimates");
    expect(shelf?.textContent).toContain("original PDF graphics and page layouts are not reproduced");
    expect(doc.querySelectorAll(".build-library-fallback-track .build-reel-card")).toHaveLength(67);
    expect(doc.querySelectorAll("#reports .golden-book-item")).toHaveLength(5);
    expect(doc.getElementById("rvModal")).not.toBeNull();
  });
});


describe("Native report PDF downloads", () => {
  it("uses a browser blob URL instead of a preview-only download integration", () => {
    expect(reportViewer).toContain("new Blob(");
    expect(reportViewer).toContain("URL.createObjectURL(blob)");
    expect(reportViewer).toContain("a.download=current.fname");
    expect(reportViewer).toContain("dl.hidden=false");
    expect(reportViewer).not.toContain("window.claude");
    expect(reportViewer).not.toContain("downloads.save");
  });
});

describe("Unified Golden Report book presentation", () => {
  it("uses one consistent book component in Work and Reports", () => {
    const workBooks = Array.from(doc.querySelectorAll<HTMLElement>("#work .golden-book-item"));
    const archiveBooks = Array.from(doc.querySelectorAll<HTMLElement>("#reports .golden-book-item"));
    expect(workBooks).toHaveLength(3);
    expect(archiveBooks).toHaveLength(5);
    const all = [...workBooks, ...archiveBooks];
    expect(all).toHaveLength(8);
    expect(new Set(all.map(x => x.querySelector("img")?.getAttribute("src"))).size).toBe(8);
    for (const book of all) {
      expect(book.querySelector(".golden-book-visual img")).not.toBeNull();
      expect(book.querySelector(".golden-book-index")?.textContent).toContain("GOLDEN REPORT");
      expect(book.querySelector(".golden-book-exposure strong")).not.toBeNull();
      expect(book.querySelector(".golden-book-read")).not.toBeNull();
      const cover = book.querySelector("img")?.getAttribute("src") ?? "";
      expect(cover).toMatch(/^\/covers\/[a-z0-9-]+\.svg$/);
      expect(readFileSync(resolve(process.cwd(), "public" + cover), "utf8")).toContain("<svg");
    }
  });

  it("opens every archive from a real local HTML source instead of a temporary blob", () => {
    const books = Array.from(doc.querySelectorAll<HTMLElement>("#reports .golden-book-item"));
    const expected = ["stay-dry-roofing", "degrandis-consulting", "gpd-group", "hamida-architects", "purpose-and-glow"];
    expect(books).toHaveLength(expected.length);
    for (const [index, book] of books.entries()) {
      const href = "/reports/" + expected[index] + ".pdf";
      expect(book.querySelector<HTMLAnchorElement>(".golden-book-link")?.getAttribute("href")).toBe(href);
      expect(book.querySelector<HTMLAnchorElement>(".golden-book-read")?.getAttribute("href")).toBe(href);
      expect(book.querySelectorAll("a[data-pdf]")).toHaveLength(0);
      const archive = readFileSync(resolve(process.cwd(), "public/reports/" + expected[index] + ".html"), "utf8");
      expect(archive).toContain("<!doctype html>");
      expect(archive).toContain("</html>");
      expect(archive).toContain("Print / Save PDF");
      const rawText = readFileSync(resolve(process.cwd(), "public/reports/" + expected[index] + ".txt"), "utf8");
      expect(rawText.length).toBeGreaterThan(1000);
    }
    expect(enhancedBody).not.toContain("/_blob/");
    expect(reportViewer).toContain(".golden-book-item, .case");
  });

  it("restores all 4 verified PDF sources in exact page order", () => {
    const verified: Array<[string, number]> = [
      ["stay-dry-roofing", 21], ["degrandis-consulting", 22],
      ["gpd-group", 24], ["hamida-architects", 71],
    ];
    for (const [slug, count] of verified) {
      const archive = readFileSync(resolve(process.cwd(), "public/reports/" + slug + ".html"), "utf8");
      expect((archive.match(/class="report-page"/g) ?? [])).toHaveLength(count);
      expect(archive).toContain("Page 1 of " + count);
      expect(archive).toContain("Page " + count + " of " + count);
      expect(archive).toContain("extracted text");
    }
  });

  it("labels the unmatched Purpose and Glow report as an unverified draft", () => {
    const archive = readFileSync(resolve(process.cwd(), "public/reports/purpose-and-glow.html"), "utf8");
    expect((archive.match(/class="report-page"/g) ?? [])).toHaveLength(14);
    expect(archive).toContain("Unverified working draft");
    expect(archive).toContain("not the original final PDF");
    expect(doc.querySelector("#reports .golden-book-verification")?.textContent).toContain("Unverified");
  });
});

describe("Downloadable Golden Report PDF editions", () => {
  it("serves eight real PDF binaries instead of text-only page links", () => {
    const slugs = ["shamrock-companies","tcc-rocks","1795-group","stay-dry-roofing",
      "degrandis-consulting","gpd-group","hamida-architects","purpose-and-glow"];
    const books = Array.from(doc.querySelectorAll<HTMLElement>(".golden-book-item"));
    expect(books).toHaveLength(8);
    for (const slug of slugs) {
      const item = books.find(b => b.querySelector<HTMLImageElement>("img")?.getAttribute("src") === "/covers/" + slug + ".svg");
      expect(item).toBeTruthy();
      expect(item?.querySelector<HTMLAnchorElement>(".golden-book-read")?.getAttribute("href")).toBe("/reports/" + slug + ".pdf");
      expect(item?.querySelector<HTMLAnchorElement>(".golden-book-download")?.getAttribute("download")).toBe(slug + ".pdf");
      expect(item?.querySelector<HTMLAnchorElement>(".golden-book-online")?.getAttribute("href")).toBe("/reports/" + slug + ".html");
      const pdf = readFileSync(resolve(process.cwd(), "public/reports/" + slug + ".pdf"));
      expect(pdf.length).toBeGreaterThan(2000);
      expect(pdf.subarray(0, 5).toString("ascii")).toBe("%PDF-");
      expect(pdf.subarray(-12).toString("ascii")).toContain("%%EOF");
    }
  });

  it("uses Aetheris Technology as the visible brand and a contrasting portal action", () => {
    expect(doc.querySelector(".nav .mark")?.textContent).toBe("AETHERIS TECHNOLOGY");
    expect(doc.querySelector(".hero .who b")?.textContent).toBe("Aetheris Technology");
    expect(css).toContain(".nav .nav-portal{background:#f26a31");
  });
});

describe("Uploaded 3D carousels are full-size primary displays", () => {
  it("never requires opening a dropdown for the systems or Golden Reports", () => {
    for (const id of ["build-gallery", "golden-report-books", "reports"]) {
      expect(doc.getElementById(id)).not.toBeNull();
      expect(doc.querySelectorAll(`#${id} details`)).toHaveLength(0);
    }
    expect(doc.querySelectorAll(".build-library-fallback-track .build-reel-card")).toHaveLength(67);
    expect(doc.querySelectorAll("#work .golden-report-fallback .golden-book-item")).toHaveLength(3);
    expect(doc.querySelectorAll("#reports .golden-report-fallback .golden-book-item")).toHaveLength(5);
  });

  it("shows the real 3D carousels when mounted, and normal linked covers as no-JS fallback", () => {
    expect(css).toContain(".portfolio-carousel-mount:not(:empty) + .build-library-fallback");
    expect(css).toContain(".portfolio-report-flow-mount:not(:empty) + .golden-report-fallback");
    expect(css).not.toContain(".golden-report-index");
    expect(css).not.toContain(".build-library-details");
    expect(doc.querySelector("#systems-motion-carousel + .build-library-fallback")).not.toBeNull();
    expect(doc.querySelector("#golden-featured-flow + .golden-report-fallback")).not.toBeNull();
    expect(doc.querySelector("#golden-archive-flow + .golden-report-fallback")).not.toBeNull();
  });
});
