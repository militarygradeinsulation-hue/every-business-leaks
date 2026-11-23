import { createFileRoute } from "@tanstack/react-router";
import { memo, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { CoverFlowCarousel } from "@/components/ui/3-d-coverflow-carousel";
import { reportSlides } from "@/site/portfolio-carousel-data";
import { ServicePricingTiles } from "@/components/service-pricing-tiles";
import css from "@/site/site.css.txt?raw";
import portfolioCss from "@/site/portfolio.css?raw";
import v4Css from "@/site/jt-v4-effects.css?raw";
import rawBody from "@/site/body.html?raw";
import v4Simulator from "@/site/jt-v4-simulator.html?raw";
import v4Chrome from "@/site/jt-v4-chrome.html?raw";
import buildCatalog from "@/site/build-catalog.json";
import { enhancePortfolioPage } from "@/site/portfolio-enhancements";
import v4Effects from "@/site/jt-v4-effects.js.txt?raw";
import { initializeIntroController } from "@/site/intro-controller";

const TITLE = "Aetheris Technology | Every business leaks.";
const DESC =
  "Find where your business loses time and money. See the five assessment deliverables, review the evidence, and choose what to fix first.";
// Preserve all original homepage content, GPU effects, intro, carousels and pricing.
// This branch adds only a small opt-in preview link above the existing page.
const body = enhancePortfolioPage(rawBody, buildCatalog, v4Simulator, v4Chrome);

// IMPORTANT: Keep the original HTML host mounted. Creating a new
// dangerouslySetInnerHTML payload on every carousel state update can replace
// its children, detaching the portal targets and making both animations vanish.
const PortfolioHtml = memo(function PortfolioHtml() {
  return <div dangerouslySetInnerHTML={{ __html: body }} />;
});
const archivedReports = reportSlides("archive");

type PortfolioMounts = { archive: HTMLElement; pricing: HTMLElement | null };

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

type AetherisEffectsWindow = Window & {
  THREE?: unknown;
  __aetherisV4?: { stop: () => void };
};

// Three.js r128 is bundled in public/vendor, not loaded from a remote CDN.
// Cache the initialization promise so concurrent React mounts share one load.
let threeReady: Promise<void> | null = null;
function ensureBackgroundRuntime(): Promise<void> {
  const w = window as AetherisEffectsWindow;
  if (w.THREE) return Promise.resolve();
  if (!threeReady) {
    threeReady = new Promise<void>((resolve) => {
      const script = document.createElement("script");
      script.src = "/vendor/three-r128.min.js";
      script.async = true;
      script.dataset["aetherisThree"] = "local";
      script.onload = () => resolve();
      script.onerror = () => {
        console.warn("Local Three.js could not load; using atmospheric background fallback");
        resolve();
      };
      document.head.appendChild(script);
    });
  }
  return threeReady;
}

function Index() {
  const [mounts, setMounts] = useState<PortfolioMounts | null>(null);

  // Always register Skip and the failsafe before the WebGL loader starts.
  useEffect(() => initializeIntroController(document), []);

  useEffect(() => {
    const archive = document.getElementById("golden-archive-flow");
    const pricing = document.getElementById("pricing-tiles-mount");
    if (archive) {
      setMounts({ archive, pricing });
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
    let mounted = true;
    document.body.classList.add("no-js");

    // Do not let a broken screenshot stop the background or parallax runtime.
    document.querySelectorAll<HTMLImageElement>(".build-reel-shot img").forEach((image) => {
      const hideMissingImage = () => { image.hidden = true; };
      if (image.complete && image.naturalWidth === 0) hideMissingImage();
      else image.addEventListener("error", hideMissingImage, { once: true });
    });

    const run = () => {
      if (!mounted) return;
      try {
        new Function(v4Effects)();
      } catch (error) {
        // Preserve visible text and a moving CSS background on unsupported GPUs.
        document.body.classList.remove("no-js", "fx");
        document.body.classList.add("aetheris-bg-fallback");
        document.documentElement.classList.remove("has-cur");
        console.error("Aetheris V4 animation initialization failed", error);
      }
    };

    void ensureBackgroundRuntime().then(run);
    return () => {
      mounted = false;
      (window as AetherisEffectsWindow).__aetherisV4?.stop?.();
      document.body.classList.remove("no-js", "aetheris-bg-fallback");
    };
  }, []);
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: [css, portfolioCss, v4Css].join("\n") }} />
      <div className="branch-preview-ribbon" role="note" style={{ position: "relative", zIndex: 3, background: "#0D1424", borderBottom: "1px solid rgba(238,242,248,.14)", color: "#EEF2F8", padding: "9px clamp(20px,4.5vw,64px)", display: "flex", alignItems: "center", justifyContent: "center", gap: "14px", flexWrap: "wrap", textAlign: "center", fontSize: "12px", lineHeight: 1.45 }}>
        <span style={{ color: "#D9B978", fontWeight: 750, letterSpacing: ".08em" }}>BRANCH PREVIEW</span>
        <span>The original animated site is preserved.</span>
        <a href="/investigate" style={{ color: "#F47078", fontWeight: 700, textDecoration: "underline", textUnderlineOffset: "3px" }}>Explore new Business X-Ray and evidence tools</a>
      </div>
      <PortfolioHtml />
      {mounts && createPortal(
        <CoverFlowCarousel
          items={archivedReports}
          sectionLabel="ORIGINAL GOLDEN REPORTS"
          autoplayDelay={3600}
        />,
        mounts.archive,
      )}
      {mounts?.pricing && createPortal(
        <ServicePricingTiles />,
        mounts.pricing,
      )}
    </>
  );
}
