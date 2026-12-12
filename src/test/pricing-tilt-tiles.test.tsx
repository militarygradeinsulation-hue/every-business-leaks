import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import rawBody from "@/site/body.html?raw";
import catalog from "@/site/build-catalog.json";
import simulator from "@/site/jt-v4-simulator.html?raw";
import chrome from "@/site/jt-v4-chrome.html?raw";
import { enhancePortfolioPage } from "@/site/portfolio-enhancements";
import { ServicePricingTiles, SERVICE_TILE_OPTIONS, PRICING_BOOKING_URL } from "@/components/service-pricing-tiles";

const source = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8");

describe("Aetheris interactive floating pricing tiles", () => {
  it("renders exactly the agreed three options with clear prices and real booking links", () => {
    const markup = renderToStaticMarkup(createElement(ServicePricingTiles));
    const doc = new DOMParser().parseFromString(markup, "text/html");
    expect(SERVICE_TILE_OPTIONS).toHaveLength(3);
    expect([...doc.querySelectorAll<HTMLElement>(".pricing-hero-card")]).toHaveLength(3);
    expect([...doc.querySelectorAll("h3")].map(element => element.textContent)).toEqual([
      "Find It.", "Fix It.", "Scale It.",
    ]);
    expect(SERVICE_TILE_OPTIONS.map(item => item.price)).toEqual([
      "$2,500–$7,500", "$10,000–$25,000", "$25,000–$75,000+",
    ]);
    expect(doc.body.textContent).toContain("Business Forensic Assessment");
    expect(doc.body.textContent).toContain("Proof-of-Value Pilot");
    expect(doc.body.textContent).toContain("Full Implementation");
    const links = [...doc.querySelectorAll<HTMLAnchorElement>(".pricing-hero-cta")];
    expect(links).toHaveLength(3);
    expect(links.map(link => link.getAttribute("href"))).toEqual([
      PRICING_BOOKING_URL, PRICING_BOOKING_URL, PRICING_BOOKING_URL,
    ]);
    expect(links.map(link => link.textContent?.trim())).toEqual([
      "Discuss Find It", "Discuss Fix It", "Discuss Scale It",
    ]);
  });

  it("keeps the supplied tilt design but replaces all bank mockup data with business terms", () => {
    const component = source("src/components/ui/credit-card-hero.tsx");
    expect(component).toContain("useMotionValue");
    expect(component).toContain("useTransform");
    expect(component).toContain("useSpring");
    expect(component).toContain("useReducedMotion");
    expect(component).toContain("onMouseMove={handleMouseMove}");
    expect(component).toContain("onMouseLeave={resetTilt}");
    expect(component).toContain("translateZ(50px)");
    expect(component).toContain("translateZ(40px)");
    // The archive uses business service labels in place of sample bank card details.
    expect(component).not.toMatch(/\b[A-Z]+ DOE\b/);
    expect(component).not.toMatch(/\b\d{4}\b/);
    expect(SERVICE_TILE_OPTIONS.every(item =>
      item.primaryCardImage.startsWith("https://images.unsplash.com/") &&
      item.secondaryCardImage.startsWith("https://images.unsplash.com/")
    )).toBe(true);
    const css = source("src/site/portfolio.css");
    expect(css).toContain("pricing-hero-shimmer");
    expect(css).toContain("@media(max-width:750px)");
    expect(css).toContain("@media(prefers-reduced-motion:reduce)");
  });

  it("preserves HTML pricing as a no-JavaScript fallback with the remaining visual effects", () => {
    const enhanced = enhancePortfolioPage(rawBody, catalog, simulator, chrome);
    const page = new DOMParser().parseFromString(enhanced, "text/html");
    expect(page.querySelector("#pricing-tiles-mount")).not.toBeNull();
    expect(page.querySelectorAll("#pricing .service-choice")).toHaveLength(3);
    expect(page.querySelector("#pricing .service-support")?.textContent).toContain("$1,500–$5,000");
    expect(page.querySelector("#pricing .service-proof-cta")).not.toBeNull();
    expect(page.querySelector("#golden-archive-flow")).not.toBeNull();
    expect(page.querySelector("#mindprint-examples-mount")).toBeNull();
    expect(page.querySelector("#systems-motion-carousel")).toBeNull();
    expect(page.querySelector("#deliverables")).not.toBeNull();
    expect(page.querySelector("#gl")).not.toBeNull();
    expect(page.querySelector("#simC")).not.toBeNull();
    const route = source("src/routes/archive.tsx");
    expect(route).toContain("createPortal(");
    expect(route).toContain("<ServicePricingTiles />");
    expect(route).toContain("mounts.pricing");
    expect(route).not.toContain("mounts.people");
    expect(route).toContain("mounts.archive");
    expect(route).not.toContain("mounts.builds");
    const css = source("src/site/portfolio.css");
    expect(css).toContain(".pricing-tiles-mount:not(:empty) + .service-choice-grid{display:none}");
    expect(css).toContain(".pricing-tiles-mount:empty{display:none}");
  });
});
