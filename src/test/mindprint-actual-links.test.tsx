import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { AnimatedTestimonials } from "@/components/ui/animated-testimonials";
import { MINDPRINT_PORTFOLIO_EXAMPLES } from "@/site/mindprint-portfolio-data";
import { enhancePortfolioPage } from "@/site/portfolio-enhancements";
import body from "@/site/body.html?raw";
import builds from "@/site/build-catalog.json";
import simulator from "@/site/jt-v4-simulator.html?raw";
import chrome from "@/site/jt-v4-chrome.html?raw";

describe("Every Business Leaks public Mindprint links", () => {
  it("shows four stable, actual Mindprint example destinations", () => {
    expect(MINDPRINT_PORTFOLIO_EXAMPLES.map(p => new URL(p.href).pathname)).toEqual([
      "/examples/alex-hormozi",
      "/examples/codie-sanchez",
      "/examples/gary-vaynerchuk",
      "/examples/justin-welsh",
    ]);
    expect(MINDPRINT_PORTFOLIO_EXAMPLES.every(p =>
      new URL(p.href).origin === "https://mindsteal.lovable.app"
    )).toBe(true);
  });

  it("makes the main portrait, all four thumbnails, and report button actual links", () => {
    const html = renderToStaticMarkup(createElement(AnimatedTestimonials, {
      testimonials: MINDPRINT_PORTFOLIO_EXAMPLES, autoplay: false,
    }));
    const doc = new DOMParser().parseFromString(html, "text/html");
    const exampleLinks = [...doc.querySelectorAll<HTMLAnchorElement>('a[href*="/examples/"]')];
    expect(exampleLinks).toHaveLength(6); // main portrait, four thumbnails, and CTA
    const selected = MINDPRINT_PORTFOLIO_EXAMPLES[0]!;
    expect(exampleLinks.filter(link => link.href === selected.href)).toHaveLength(3);
    for (const person of MINDPRINT_PORTFOLIO_EXAMPLES) {
      expect(exampleLinks.some(link => link.href === person.href)).toBe(true);
    }
    expect(exampleLinks.every(link => link.target === "_blank")).toBe(true);
    expect(exampleLinks.every(link => link.rel.includes("noopener"))).toBe(true);
    expect(doc.querySelector('a[aria-label="Open Alex Hormozi public Mindprint report"]')).not.toBeNull();
    expect(doc.querySelectorAll('button[aria-label^="Previous Mindprint"],button[aria-label^="Next Mindprint"]').length).toBe(2);
    expect(doc.querySelectorAll('button[aria-label^="Show "]')).toHaveLength(0);
  });

  it("keeps four direct links in the no-JavaScript fallback gallery", () => {
    const source = enhancePortfolioPage(body, builds, simulator, chrome);
    const doc = new DOMParser().parseFromString(source, "text/html");
    const cards = [...doc.querySelectorAll<HTMLAnchorElement>(".mindprint-fallback-card")];
    expect(cards).toHaveLength(4);
    cards.forEach((link, index) => {
      expect(link.href).toBe(MINDPRINT_PORTFOLIO_EXAMPLES[index]!.href);
      expect(link.target).toBe("_blank");
    });
  });

  it("makes the Business Leaks portal home link unambiguous", () => {
    const portal = readFileSync(resolve(process.cwd(), "src/routes/portal.tsx"), "utf8");
    expect(portal).toContain('href="/" aria-label="Back to Business Leaks website home"');
    expect(portal).toContain("Back to Business Leaks Home");
    expect(portal).not.toContain("Back to portfolio");
  });
});
