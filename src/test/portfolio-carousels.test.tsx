import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { createElement } from "react";
import CurvedLensCarousel, { cardSize, offsetOf, pad2, restFor, springStep, wrap } from "@/components/ui/3d-curved-carousel";
import { CoverFlowCarousel } from "@/components/ui/3-d-coverflow-carousel";
import { buildSlides, reportSlides } from "@/site/portfolio-carousel-data";
import { goldenReports } from "@/site/portfolio-enhancements";
import { AETHERIS_ORIGIN, PORTAL_LINKS } from "@/lib/portalLinks";

describe("Curved systems gallery from first supplied component", () => {
  it("contains all 67 real systems with screenshots, names, descriptions and live links", () => {
    expect(buildSlides).toHaveLength(67);
    expect(new Set(buildSlides.map(slide => slide.href)).size).toBe(67);
    expect(buildSlides.every(slide => slide.title && slide.image.startsWith("https://") && slide.href?.startsWith("https://"))).toBe(true);
    expect(buildSlides.every(slide => !!slide.caption)).toBe(true);
  });

  it("exposes a canvas with working access to the active build", () => {
    const html = renderToStaticMarkup(createElement(CurvedLensCarousel, {
      slides: buildSlides,
      label: "SYSTEMS IN MOTION",
      height: "600px",
    }));
    expect(html).toContain('class="clc-canvas"');
    expect(html).toContain("Open this build");
    expect(html).toContain('rel="noopener noreferrer"');
    expect(html).toContain(buildSlides[0]?.href);
  });

  it("loops correctly, sizes larger system cards and has stable spring motion", () => {
    expect(wrap(-1, 67)).toBe(66);
    expect(offsetOf(66, 0, 67)).toBe(-1);
    expect(pad2(3)).toBe("03");
    expect(restFor(3.6, 1)).toBe(4);
    expect(cardSize(1200, 640)[0]).toBeGreaterThan(250);
    expect(springStep(0, 0, 1, 1 / 60)[0]).toBeGreaterThan(0);
  });
});

describe("Golden Report 3D CoverFlow from second supplied component", () => {
  it("uses eight real covers and the same canonical source report links", () => {
    const slides = [...reportSlides("featured"), ...reportSlides("archive")];
    expect(reportSlides("featured")).toHaveLength(3);
    expect(reportSlides("archive")).toHaveLength(5);
    expect(slides).toHaveLength(8);
    expect(slides.map(slide => slide.img)).toEqual(goldenReports.map(report => report.cover));
    expect(slides.map(slide => slide.ctaUrl)).toEqual(goldenReports.map(report => report.href));
    expect(slides.every(slide => slide.ctaUrl?.startsWith("/reports/"))).toBe(true);
    expect(slides.some(slide => slide.tag === "UNVERIFIED DRAFT")).toBe(true);
  });

  it("renders book imagery, report action and scoped carousel controls", () => {
    const html = renderToStaticMarkup(createElement(CoverFlowCarousel, {
      items: reportSlides("featured"),
      sectionLabel: "SELECTED GOLDEN REPORTS",
      autoplay: false,
    }));
    expect(html).toContain('aria-roledescription="carousel"');
    expect(html).toContain("Previous Golden Report");
    expect(html).toContain("Next Golden Report");
    expect(html).toContain('href="/reports/shamrock-companies.html"');
    expect(html).toContain('src="/covers/shamrock-companies.svg"');
    expect(html).not.toContain("BUTTER CHICKEN");
  });
});

describe("Portfolio portal entry stays on the original Aetheris backend", () => {
  it("points to the three real login entry routes, with no credentials in the portfolio", () => {
    expect(PORTAL_LINKS).toHaveLength(3);
    expect(PORTAL_LINKS.map(link => new URL(link.href).pathname)).toEqual([
      "/admin/login", "/portal", "/login",
    ]);
    for (const link of PORTAL_LINKS) {
      expect(new URL(link.href).origin).toBe(AETHERIS_ORIGIN);
      expect(link.href).not.toMatch(/token=|access_token=|password=/i);
    }
    expect(PORTAL_LINKS[2]?.href).toContain("returnTo=%2Fmy-subscription");
  });
});
