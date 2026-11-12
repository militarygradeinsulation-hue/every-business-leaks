import { createFileRoute } from "@tanstack/react-router";
import { memo, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import CurvedLensCarousel from "@/components/ui/3d-curved-carousel";
import { CoverFlowCarousel } from "@/components/ui/3-d-coverflow-carousel";
import { buildSlides, reportSlides } from "@/site/portfolio-carousel-data";
import { MINDPRINT_PORTFOLIO_EXAMPLES } from "@/site/mindprint-portfolio-data";
import { AnimatedTestimonials } from "@/components/ui/animated-testimonials";
import css from "@/site/site.css.txt?raw";
import portfolioCss from "@/site/portfolio.css?raw";
import v4Css from "@/site/jt-v4-effects.css?raw";
import rawBody from "@/site/body.html?raw";
import v4Simulator from "@/site/jt-v4-simulator.html?raw";
import v4Chrome from "@/site/jt-v4-chrome.html?raw";
import buildCatalog from "@/site/build-catalog.json";
import { enhancePortfolioPage } from "@/site/portfolio-enhancements";
import v4Effects from "@/site/jt-v4-effects.js.txt?raw";

const TITLE = "Aetheris Technology | Every business leaks.";
const DESC =
  "Business forensics, original Golden Report PDFs, and public Mindprint examples. Find what is costing your company time, leads, and revenue.";
const body = enhancePortfolioPage(rawBody, buildCatalog, v4Simulator, v4Chrome);

// IMPORTANT: Keep the original HTML host mounted. Creating a new
// dangerouslySetInnerHTML payload on every carousel state update can replace
// its children, detaching the portal targets and making both animations vanish.
const PortfolioHtml = memo(function PortfolioHtml() {
  return <div dangerouslySetInnerHTML={{ __html: body }} />;
});
const archivedReports = reportSlides("archive");

type PortfolioMounts = { builds: HTMLElement; archive: HTMLElement; people: HTMLElement };

export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,300..900&display=swap",
      },
    ],
  }),
  component: Index,
});

function Index() {
  const [mounts, setMounts] = useState<PortfolioMounts | null>(null);

  useEffect(() => {
    const builds = document.getElementById("systems-motion-carousel");
    const archive = document.getElementById("golden-archive-flow");
    const people = document.getElementById("mindprint-examples-mount");
    if (builds && archive && people) {
      setMounts({ builds, archive, people });
    }
  }, []);

  useEffect(() => {
    const menu = document.querySelector<HTMLDetailsElement>(".mobile-nav");
    if (!menu) return;
    const close = () => { menu.open = false; };
    const onClick = (event: MouseEvent) => {
      if (event.target instanceof Element && event.target.closest(".mobile-nav nav a")) close();
      else if (menu.open && event.target instanceof Node && !menu.contains(event.target)) close();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && menu.open) {
        close();
        menu.querySelector<HTMLElement>("summary")?.focus();
      }
    };
    const onHashChange = () => close();
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("hashchange", onHashChange);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("hashchange", onHashChange);
    };
  }, []);

  useEffect(() => {
    let disposed = false;
    let cleanup: (() => void) | undefined;
    document.body.classList.add("no-js");
    // Keep a readable fallback if a companion project screenshot is unavailable.
    document.querySelectorAll<HTMLImageElement>(".build-reel-shot img").forEach((image) => {
      const hideMissingImage = () => { image.hidden = true; };
      if (image.complete && image.naturalWidth === 0) hideMissingImage();
      else image.addEventListener("error", hideMissingImage, { once: true });
    });
    const run = () => {
      if (disposed) return;
      // The page animation is optional. Original report PDFs are ordinary
      // browser links and do not require the old generated-report viewer.
      try { cleanup = new Function(v4Effects)(); } catch (error) {
        // Do not trap visitors in a hidden custom cursor or unrevealed content.
        document.documentElement.classList.remove("has-cur");
        document.body.classList.remove("fx");
        console.error("Portfolio animation failed", error);
      }
    };
    const stop = () => { disposed = true; cleanup?.(); document.body.classList.remove("no-js"); };
    if ((window as unknown as { THREE?: unknown }).THREE) { run(); return stop; }
    const s = document.createElement("script");
    s.src = "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";
    s.onload = run;
    s.onerror = run;
    document.head.appendChild(s);
    return () => { s.onload = null; s.onerror = null; s.remove(); stop(); };
  }, []);
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: [css, portfolioCss, v4Css].join("\n") }} />
      <PortfolioHtml />
      {mounts && createPortal(
        <CurvedLensCarousel
          slides={buildSlides}
          label="SYSTEMS IN MOTION / 67 REAL BUILDS"
          background="#08101d"
          ink="#f0eee9"
          height="clamp(480px, 55vw, 660px)"
          bend={0.5}
        />,
        mounts.builds,
      )}
      {mounts && createPortal(
        <AnimatedTestimonials
          testimonials={MINDPRINT_PORTFOLIO_EXAMPLES}
          autoplay
          className="mindprint-portfolio-carousel"
        />,
        mounts.people,
      )}
      {mounts && createPortal(
        <CoverFlowCarousel
          items={archivedReports}
          sectionLabel="ORIGINAL GOLDEN REPORTS"
          autoplayDelay={3600}
        />,
        mounts.archive,
      )}
    </>
  );
}
