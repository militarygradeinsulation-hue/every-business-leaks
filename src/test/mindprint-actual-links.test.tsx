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
  it("opens four original owner-approved full saved Intel Reports", () => {
    expect(MINDPRINT_PORTFOLIO_EXAMPLES.map((p) => new URL(p.href).pathname)).toEqual([
      "/shared-intel/b3duZXI.XOkkyYu5Cuw3_sdeX6zAMiN3vD7uWP3X8q6Dh6pA1-M",
      "/shared-intel/b3duZXI._SWaQWj6_udrvjQG5Z-fpobIX-Ef-jB6kCtQHjscD8g",
      "/shared-intel/b3duZXI.49YOAHG-6GHVsh7KBf6DkQn7XIr9OXyupzN34WjkAbI",
      "/shared-intel/b3duZXI.PAT1Ereym5t2C_35SnyhGT-yQU49QJnF4L8AL5q55OI",
    ]);
    expect(
      MINDPRINT_PORTFOLIO_EXAMPLES.every(
        (p) => new URL(p.href).origin === "https://mindsteal.lovable.app" && p.href === p.liveHref,
      ),
    ).toBe(true);
    expect(
      MINDPRINT_PORTFOLIO_EXAMPLES.every(
        (p) =>
          new URL(p.href).pathname.startsWith("/shared-intel/b3duZXI.") &&
          new URL(p.href).pathname.split(".")[1]?.length === 43,
      ),
    ).toBe(true);
  });

  it("makes the main portrait, all four thumbnails, and report button actual links", () => {
    const html = renderToStaticMarkup(
      createElement(AnimatedTestimonials, {
        testimonials: MINDPRINT_PORTFOLIO_EXAMPLES,
        autoplay: false,
      }),
    );
    const doc = new DOMParser().parseFromString(html, "text/html");
    const exampleLinks = [
      ...doc.querySelectorAll<HTMLAnchorElement>(
        'a[href^="https://mindsteal.lovable.app/shared-intel/"]:not([target="_blank"])',
      ),
    ];
    expect(exampleLinks).toHaveLength(6); // main portrait, four thumbnails, and CTA
    const selected = MINDPRINT_PORTFOLIO_EXAMPLES[0]!;
    expect(exampleLinks.filter((link) => link.getAttribute("href") === selected.liveHref)).toHaveLength(3);
    for (const person of MINDPRINT_PORTFOLIO_EXAMPLES) {
      expect(exampleLinks.some((link) => link.getAttribute("href") === person.liveHref)).toBe(true);
    }
    const original = [...doc.querySelectorAll<HTMLAnchorElement>('a[href*="/shared-intel/"][target="_blank"]')];
    expect(original).toHaveLength(1);
    expect(original[0]?.getAttribute("href")).toBe(selected.liveHref);
    expect(original[0]?.target).toBe("_blank");
    expect(original[0]?.rel).toContain("noopener");
    expect(
      doc.querySelector('a[aria-label="Open Alex Hormozi complete original Mindprint Intel Report"]'),
    ).not.toBeNull();
    expect(
      doc.querySelectorAll('button[aria-label^="Previous Mindprint"],button[aria-label^="Next Mindprint"]').length,
    ).toBe(2);
    expect(doc.querySelectorAll('button[aria-label^="Go to example "]')).toHaveLength(4);
    expect(html).toContain("View full live Mindprint");
    expect(html).toContain("Original saved Intel Report");
    expect(html).toContain("Quick, Full, and Intel");
    expect(html).not.toContain("What this example shows");
  });

  it("does not display Mindprint examples on the public homepage", () => {
    const html = enhancePortfolioPage(body, builds, simulator, chrome);
    const doc = new DOMParser().parseFromString(html, "text/html");
    expect(doc.querySelector("#work")).toBeNull();
    expect(doc.querySelector("#mindprint-examples-mount")).toBeNull();
    expect(doc.querySelectorAll(".mindprint-fallback-card")).toHaveLength(0);
    expect(doc.querySelector('.desktop-nav a[href="#work"]')).toBeNull();
    expect(doc.querySelector('.mobile-nav a[href="#work"]')).toBeNull();
  });

  it("makes the Business Leaks portal home link unambiguous", () => {
    const portal = readFileSync(resolve(process.cwd(), "src/routes/portal.tsx"), "utf8");
    expect(portal).toContain('href="/"');
    expect(portal).toContain("Back to Business Leaks");
    expect(portal).toContain("Continue to Aetheris.");
    expect(portal).toContain('href="https://aetheris.technology/portal"');
    expect(portal).not.toContain("PORTAL_LINKS");
    expect(portal).not.toContain("Back to portfolio");
  });
});
