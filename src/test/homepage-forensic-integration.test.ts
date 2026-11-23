import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import rawBody from "@/site/body.html?raw";
import catalog from "@/site/build-catalog.json";
import simulator from "@/site/jt-v4-simulator.html?raw";
import chrome from "@/site/jt-v4-chrome.html?raw";
import { enhancePortfolioPage } from "@/site/portfolio-enhancements";
import { archiveQuality, estimateOpportunity, hypotheses, stages } from "@/lib/forensic-preview";

const source = (path: string) => readFileSync(resolve(process.cwd(),path),"utf8");
const combined = enhancePortfolioPage(rawBody,catalog,simulator,chrome);
const withMount = combined.replace('<section class="business-questions"', '<div id="forensic-tools-mount"></div>\n<section class="business-questions"');
const doc = new DOMParser().parseFromString(withMount,"text/html");

describe("Forensic improvements preserve existing homepage",() => {
  it("adds the new tools inside the original journey without replacing the brand or sections",() => {
    const mount = doc.querySelector("#forensic-tools-mount");
    const questions = doc.querySelector("#questions");
    const proof = doc.querySelector("#proof");
    expect(mount).not.toBeNull();
    expect(proof).not.toBeNull();
    expect(questions).not.toBeNull();
    expect(mount?.compareDocumentPosition(questions!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(doc.querySelector(".nav .mark")?.textContent).toContain("AETHERIS TECHNOLOGY");
    expect(doc.querySelector("#gl")).not.toBeNull();
    expect(doc.querySelector("#golden-archive-flow")).not.toBeNull();
    expect(doc.querySelector("#pricing-tiles-mount")).not.toBeNull();
    expect(doc.querySelector("#introN")).not.toBeNull();
  });
  it("keeps original animation loader, CSS, and carousel in the homepage route",() => {
    const index = source("src/routes/index.tsx");
    expect(index).toContain("new Function(v4Effects)()");
    expect(index).toContain("ensureBackgroundRuntime()");
    expect(index).toContain("initializeIntroController(document)");
    expect(index).toContain("<CoverFlowCarousel");
    expect(index).toContain("<ServicePricingTiles");
    expect(index).toContain("createPortal(<HomepageForensicTools />, mounts.forensic)");
  });
  it("keeps evidence and hypotheses honest",() => {
    expect(archiveQuality.verified).toBeLessThan(archiveQuality.findings);
    expect(stages.some(stage => stage.status==="unknown")).toBe(true);
    expect(hypotheses.every(item=>item.wouldDisprove && item.alternative && item.test)).toBe(true);
  });
  it("economic scenario does not claim a negative improvement as a loss",() => {
    const out=estimateOpportunity({monthlyVisits:2000,currentInquiryPct:5,improvedInquiryPct:3,winPct:30,contributionPerWin:1200});
    expect(out.annualContribution).toBe(0);
  });
  it("uses original brand palette in the embedded module",() => {
    const css=source("src/components/forensic-preview/homepage-forensic.css");
    expect(css).toContain("var(--red)");
    expect(css).toContain("var(--brass)");
    expect(css).toContain("var(--text)");
  });
});
