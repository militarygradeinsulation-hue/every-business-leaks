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

describe("Original Golden Report PDFs in the 3D gallery", () => {
  it("uses four authentic PDFs and original covers from the Mindprint library", () => {
    const slides = reportSlides("archive");
    expect(reportSlides("featured")).toHaveLength(0);
    expect(slides).toHaveLength(4);
    expect(goldenReports).toHaveLength(4);
    expect(slides.map(slide => slide.img)).toEqual(goldenReports.map(report => report.cover));
    expect(slides.map(slide => slide.ctaUrl)).toEqual(goldenReports.map(report => report.href));
    const names = ["stay-dry-roofing", "joe-degrandis", "joe-ciuni", "hamida-architects"];
    expect(slides.map(slide => new URL(slide.ctaUrl!, "https://site.example").pathname)).toEqual(
      names.map(name => "/golden-reports/" + name + ".pdf"),
    );
    expect(slides.every(slide => slide.ctaUrl?.startsWith("/golden-reports/"))).toBe(true);
    expect(slides.every(slide => slide.img.startsWith("/golden-reports/"))).toBe(true);
    expect(slides.map(slide => slide.fallbackImg)).toEqual(
      ["stay-dry-roofing", "degrandis-consulting", "gpd-group", "hamida-architects"]
        .map(slug => "/covers/" + slug + ".svg"),
    );
    expect(slides.every(slide => slide.ctaUrl?.endsWith(".pdf"))).toBe(true);
    expect(slides.every(slide => slide.tag === "AETHERIS / ORIGINAL GOLDEN REPORT")).toBe(true);
  });

  it("renders actual PDF links and interactive carousel controls", () => {
    const html = renderToStaticMarkup(createElement(CoverFlowCarousel, {
      items: reportSlides("archive"),
      sectionLabel: "ORIGINAL GOLDEN REPORTS",
      autoplay: false,
    }));
    expect(html).toContain('aria-roledescription="carousel"');
    expect(html).toContain("Previous Golden Report");
    expect(html).toContain("Next Golden Report");
    expect(html).toContain('href="/golden-reports/stay-dry-roofing.pdf"');
    expect(html).toContain("stay-dry-roofing-cover.jpg");
    expect(html).toContain('class="golden-mobile-info"');
    expect(html).toContain('class="golden-coverflow-controls"');
    expect(html).toContain('golden-coverflow-book:not(.golden-active-book)');
    expect(html).toContain("Open original report PDF");
    expect(html).toContain("Download current original report PDF");
    expect(html).toContain("download=");
    expect(html).toContain("/covers/stay-dry-roofing.svg");

    expect(html).not.toContain('href="/reports/');
    expect(html).not.toContain("UNVERIFIED DRAFT");
  });
});

describe("Portfolio portal entry stays on the original Aetheris backend", () => {
  it("keeps the three Aetheris logins and adds two quick access destinations", () => {
    expect(PORTAL_LINKS).toHaveLength(5);
    expect(PORTAL_LINKS.slice(0, 3).map(link => new URL(link.href).pathname)).toEqual([
      "/admin/login", "/portal", "/login",
    ]);
    expect(PORTAL_LINKS.slice(3).map(link => link.href)).toEqual([
      "https://aetheriscommand.lovable.app/command",
      "https://mindsteal.lovable.app/",
    ]);
    for (const link of PORTAL_LINKS) {
      expect(link.href).not.toMatch(/token=|access_token=|password=/i);
    }
    expect(PORTAL_LINKS.slice(0, 3).every(link => new URL(link.href).origin === AETHERIS_ORIGIN)).toBe(true);
    expect(PORTAL_LINKS.filter(link => link.kind === "quick")).toHaveLength(2);
    expect(PORTAL_LINKS[2]?.href).toContain("returnTo=%2Fmy-subscription");
  });
});
