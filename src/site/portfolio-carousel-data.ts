import builds from "@/site/build-catalog.json";
import { goldenReports, sortForPresentation } from "@/site/portfolio-enhancements";
import type { LensSlide } from "@/components/ui/3d-curved-carousel";
import type { CarouselItem } from "@/components/ui/3-d-coverflow-carousel";

// Reuse the canonical 67-product catalog and its existing priority order.
// No stock assets, extra scraping, backend credits, or invented project links.
export const buildSlides: LensSlide[] = sortForPresentation(builds).map((build, index) => ({
  title: build.title,
  kicker: `SYSTEM ${String(index + 1).padStart(2, "0")} / ${builds.length}`,
  caption: build.description,
  image: build.image,
  alt: `Screenshot of ${build.title}`,
  href: build.url,
}));

export const reportSlides = (group: "featured" | "archive"): CarouselItem[] =>
  goldenReports.filter(report => report.group === group).map(report => ({
    tag: report.needsReview ? "UNVERIFIED DRAFT" : "AETHERIS / GOLDEN REPORT",
    titleLine1: report.company,
    titleLine2: report.needsReview ? "Needs review" : report.area,
    desc: `${report.needsReview ? "Unverified modeled" : "Modeled"} exposure: ${report.exposure} per year. ${report.findings}.`,
    img: report.cover,
    ctaText: "Open Report PDF",
    ctaUrl: report.href,
  }));
